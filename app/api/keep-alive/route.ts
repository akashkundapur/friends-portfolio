import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Never cached: the whole point is to really reach the database each time.
export const dynamic = "force-dynamic";

/** Compares two secrets without leaking, through timing, how much of a guess was right. */
function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Supabase pauses free projects that nobody touches for a week. Vercel calls this once a day
 * (see vercel.json) and it does one tiny read, which counts as activity. Vercel sends the
 * CRON_SECRET as a Bearer token automatically; anyone else gets a 401.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";

  if (!secret || !sameSecret(given, secret)) {
    return NextResponse.json({ ok: false, error: "Not allowed" }, { status: 401 });
  }

  const { error } = await createAdminClient().from("profile").select("id").limit(1);
  if (error) {
    console.error("[keep-alive] database check failed:", error.message);
    return NextResponse.json({ ok: false, error: "Database check failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, checkedAt: new Date().toISOString() });
}
