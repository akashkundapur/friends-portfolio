import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";

/** At most this many messages from one visitor in this window. */
export const RATE_LIMIT = { max: 3, windowMs: 10 * 60 * 1000 };

/**
 * The visitor's address as set by the hosting platform. Vercel puts the real one first in
 * x-forwarded-for; anything a visitor sends themselves is added after it, so take the first.
 */
export function getClientIp(headers: Pick<Headers, "get">): string | null {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || null;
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

/** True when this visitor has already used up their messages for the current window. */
export async function isRateLimited(
  db: SupabaseClient<Database>,
  ipHash: string,
  now: number = Date.now(),
): Promise<boolean> {
  const since = new Date(now - RATE_LIMIT.windowMs).toISOString();
  const { count, error } = await db
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);

  if (error) throw new Error(error.message);
  return (count ?? 0) >= RATE_LIMIT.max;
}
