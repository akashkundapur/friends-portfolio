import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";

/** At most this many messages from one visitor in this window. */
export const RATE_LIMIT = { max: 3, windowMs: 10 * 60 * 1000 };

/**
 * A backstop for everybody together: past this many messages in an hour, new ones are still
 * saved (so a real person is never turned away) but no more emails are sent. It stops a flood
 * from many addresses burning through the owner's Gmail allowance or inbox.
 */
export const GLOBAL_EMAIL_CAP = { max: 20, windowMs: 60 * 60 * 1000 };

/**
 * The visitor's address, from the headers the hosting platform sets itself.
 *
 * On Vercel, `x-vercel-forwarded-for` and `x-real-ip` come from Vercel's edge and cannot be
 * forged by the visitor, and Vercel also overwrites `x-forwarded-for` rather than appending to
 * it. We prefer those, and only fall back to `x-forwarded-for` (first entry) elsewhere, e.g.
 * when running on your own computer. Behind some other proxy that passes a visitor's own
 * `x-forwarded-for` through, this could be forged: the global cap above is the backstop.
 */
export function getClientIp(headers: Pick<Headers, "get">): string | null {
  const trusted = headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip")?.trim();
  return trusted || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}

/**
 * Turns an IP address into the short code stored with each message, so the limit can be
 * enforced without keeping anyone's actual address in the database.
 *
 * Two privacy decisions are made here:
 *
 *   1. The salt changes every day (the UTC date is mixed in, along with the owner's secret).
 *      So the same visitor gets a different code each day, and an old message can never be
 *      linked to a visitor's later ones. The cost is small: a visitor whose burst straddles
 *      midnight UTC gets a fresh allowance, which is harmless for a contact form.
 *
 *   2. No address (`ip === null`): everyone without one shares a single code, and so a single
 *      limit. On Vercel an address is always present, so this only happens when running on your
 *      own computer or behind an unusual proxy, where sharing one cautious limit is the safe
 *      choice. (The hourly cap on emails also still applies.)
 *
 * `now` is a parameter only so tests can check the daily change.
 */
export function hashIp(ip: string | null, now: Date = new Date()): string {
  const day = now.toISOString().slice(0, 10);
  const salt = process.env.CRON_SECRET ?? "";
  return createHash("sha256")
    .update(`${salt}:${day}:${ip ?? "unknown"}`)
    .digest("hex");
}

type NewMessage = Database["public"]["Tables"]["contact_messages"]["Insert"] & { ip_hash: string };

/**
 * Saves a message only if its sender is within the limit, without a race.
 *
 * Checking first and saving after would let a burst of simultaneous requests all pass the
 * check. So we save first, then count ALL of the sender's messages from the window onward
 * (including any that arrived just after ours), and remove our own row if there are too many.
 *
 * Why this can't be beaten: a request only counts after its own row is saved. If two requests
 * overlap, whichever counts second must see the first one's row, so the two can never both
 * miss each other. Therefore the rows that survive never add up to more than the limit.
 * (We deliberately don't try to rank requests by timestamp: Postgres stamps a row with when
 * its transaction started, which need not match the order rows became visible.)
 * The price is that a burst of simultaneous messages can reject each other, which is fine
 * for a contact form: someone sending that fast is not a person.
 */
export async function saveWithinLimit(
  db: SupabaseClient<Database>,
  message: NewMessage,
): Promise<"saved" | "limited"> {
  const { data, error } = await db.from("contact_messages").insert(message).select("id, created_at").single();
  if (error || !data) throw new Error(error?.message ?? "the message could not be saved");

  const since = new Date(new Date(data.created_at).getTime() - RATE_LIMIT.windowMs).toISOString();
  const { count, error: countError } = await db
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", message.ip_hash)
    .gte("created_at", since);

  if (countError) {
    await db.from("contact_messages").delete().eq("id", data.id);
    throw new Error(countError.message);
  }
  if ((count ?? 0) > RATE_LIMIT.max) {
    await db.from("contact_messages").delete().eq("id", data.id);
    return "limited";
  }
  return "saved";
}

/** True when so many messages arrived in the last hour that emailing each one would be unsafe. */
export async function emailsPaused(db: SupabaseClient<Database>, now: number = Date.now()): Promise<boolean> {
  const since = new Date(now - GLOBAL_EMAIL_CAP.windowMs).toISOString();
  const { count, error } = await db
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);

  // If we can't tell, hold the emails back: the message is safe in the dashboard either way.
  return error ? true : (count ?? 0) > GLOBAL_EMAIL_CAP.max;
}
