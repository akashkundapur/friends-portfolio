"use server";

import { requireOwner } from "@/lib/auth";
import type { ActionResult } from "@/lib/actions/owner-action";
import { createGmailTransport, explainMailError } from "@/lib/email/send";

/**
 * Sends the owner a test email and reports exactly what happened. A real contact-form message
 * never shows email problems (the message is saved either way), so this is how to check setup.
 */
export async function sendTestEmail(): Promise<ActionResult> {
  const { supabase } = await requireOwner();

  const transport = createGmailTransport();
  if (!transport) {
    return {
      ok: false,
      message:
        "Email isn't set up yet. In Vercel add GMAIL_USER and GMAIL_APP_PASSWORD (Settings → Environment Variables), then Redeploy.",
    };
  }

  const { data } = await supabase.from("profile").select("contact_email").eq("id", 1).maybeSingle();
  const to = data?.contact_email || process.env.OWNER_EMAIL?.trim() || "";
  const from = process.env.GMAIL_USER!.trim();

  try {
    await transport.sendMail({
      from: { name: "Your portfolio", address: from },
      to,
      subject: "Test email from your portfolio",
      text: "It works! Messages sent through your contact form will arrive in this inbox.",
      html: "<p><strong>It works!</strong> Messages sent through your contact form will arrive in this inbox.</p>",
    });
    return { ok: true, message: `Test email sent to ${to}. Check your inbox (and the spam folder).` };
  } catch (error) {
    console.error("[email test]", (error as { code?: string })?.code, error instanceof Error ? error.message : error);
    return { ok: false, message: explainMailError(error) };
  }
}
