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
 * TODO(you): hand-off #3. This is a privacy trade-off, and it is yours to decide:
 *   1. Salt: a fixed secret (as below) lets the same visitor be recognised forever; a salt that
 *      changes daily (e.g. mix in the date) means yesterday's codes can never be matched to today's.
 *   2. No address (`ip === null`, e.g. running locally or behind an odd proxy): below, everyone
 *      without one shares a single code and so a single limit. Is that right, or should those
 *      visitors be let through, or told apart another way?
 */
export function hashIp(ip: string | null): string {
  const salt = process.env.CRON_SECRET ?? "";
  return createHash("sha256")
    .update(`${salt}:${ip ?? "unknown"}`)
    .digest("hex");
}

type NewMessage = Database["public"]["Tables"]["contact_messages"]["Insert"] & { ip_hash: string };

/**
 * Saves a message only if its sender is within the limit, without a race.
 *
 * Checking first and saving after would let a burst of simultaneous requests all pass the
 * check. So we save first, then count the sender's messages in the window up to and including
 * this one. Every request ends up with a distinct place in that order, so only the first
 * `max` survive; any beyond it removes its own row and reports "limited".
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
    .gte("created_at", since)
    .lte("created_at", data.created_at);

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
