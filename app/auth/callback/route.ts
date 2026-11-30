import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isOwnerEmail } from "@/lib/owner";
import { createClient } from "@/lib/supabase/server";

/** Where the emailed magic link lands. Exchanges it for a session, owner only. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const goTo = (path: string) => NextResponse.redirect(new URL(path, request.url));

  // Supabase reports dead links by redirecting here with an error in the URL.
  if (params.get("error")) {
    return goTo(
      params.get("error_code") === "otp_expired" ? "/login?error=expired" : "/login?error=link",
    );
  }

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  let failed = true;
  if (code) {
    failed = Boolean((await supabase.auth.exchangeCodeForSession(code)).error);
  } else if (tokenHash && type) {
    failed = Boolean((await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error);
  }
  if (failed) return goTo("/login?error=link");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isOwnerEmail(user?.email)) {
    await supabase.auth.signOut();
    return goTo("/login?error=private");
  }

  return goTo("/dashboard");
}
