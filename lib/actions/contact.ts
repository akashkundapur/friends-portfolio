"use server";

import { headers } from "next/headers";
import { getClientIp } from "@/lib/contact/rate-limit";
import { submitContact, type ContactResult } from "@/lib/contact/submit";
import { sendMail } from "@/lib/email/send";
import { getMissingEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

/** Public: anyone can call this, so it validates everything itself and never trusts the browser. */
export async function sendContactMessage(input: unknown): Promise<ContactResult> {
  if (getMissingEnv().length > 0) {
    return { ok: false, message: "This site isn't fully set up yet. Please try again later." };
  }

  try {
    return await submitContact(input, {
      db: createAdminClient(),
      ip: getClientIp(await headers()),
      send: (mail) => sendMail(mail),
      fallbackRecipient: process.env.OWNER_EMAIL ?? "",
    });
  } catch (error) {
    console.error("[contact] unexpected failure:", error);
    return { ok: false, message: "Something went wrong on our side. Please try again in a moment." };
  }
}
