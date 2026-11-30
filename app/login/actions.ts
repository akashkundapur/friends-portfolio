"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod";
import { getTrustedOrigin } from "@/lib/env";
import { isOwnerEmail } from "@/lib/owner";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  status: "idle" | "sent" | "error";
  message: string;
  email?: string;
};

export async function sendMagicLink(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!z.email().safeParse(email).success) {
    return { status: "error", message: "That doesn't look like an email address.", email };
  }

  // Checked before talking to Supabase, so nobody else can trigger an email.
  if (!isOwnerEmail(email)) {
    return { status: "error", message: "This portfolio is private to edit 🙏", email };
  }

  // The link should return to the site the owner is on now (the browser keeps a one-time
  // secret in a cookie there), but only if that address is one of ours.
  const origin = getTrustedOrigin((await headers()).get("origin"));
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });

  if (error) {
    const message =
      error.status === 429
        ? "Too many emails requested. Supabase allows only a few per hour, so wait a bit and try again."
        : `Supabase couldn't send the email: ${error.message}`;
    return { status: "error", message, email };
  }

  return { status: "sent", message: "Check your inbox for your magic link ✨", email };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
