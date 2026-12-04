import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { isEmailConfigured } from "@/lib/env";

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Where a reply should go (the visitor, when this is the owner's notification). */
  replyTo?: string;
  /** Display name shown next to the sending address. */
  fromName: string;
};

/** Gmail through an app password. Returns null when GMAIL_USER / GMAIL_APP_PASSWORD aren't set. */
export function createGmailTransport(): Transporter | null {
  if (!isEmailConfigured()) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER!.trim(), pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s+/g, "") },
    // Serverless functions only live for seconds, so never wait on a slow connection.
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 10_000,
  });
}

/** Turns a failure from Gmail or the network into advice a non-technical owner can act on. */
export function explainMailError(error: unknown): string {
  const { code, responseCode, message } = (error ?? {}) as { code?: string; responseCode?: number; message?: string };

  if (code === "EAUTH" || responseCode === 534 || responseCode === 535) {
    return (
      "Gmail rejected the login. Check that GMAIL_APP_PASSWORD is the 16-letter App Password (not your normal Gmail password), " +
      "that 2-Step Verification is on for that Google account, and that GMAIL_USER is the same account the App Password was made for."
    );
  }
  if (code && ["ETIMEDOUT", "ECONNECTION", "ESOCKET", "EDNS", "ECONNRESET"].includes(code)) {
    return "Couldn't reach Gmail from the server. Try again in a minute.";
  }
  if (code === "EENVELOPE") {
    return "The recipient address isn't valid. Check your Contact email in Settings.";
  }
  return `Gmail said: ${(message ?? "unknown error").slice(0, 200)}`;
}

/**
 * Sends one email. Never throws: the visitor's message is already saved by the time we
 * get here, so a failed email must not turn into a failed form. Returns whether it was sent.
 */
export async function sendMail(mail: Mail, transport: Transporter | null = createGmailTransport()): Promise<boolean> {
  if (!transport) return false;

  try {
    const sender = process.env.GMAIL_USER?.trim() ?? "";
    await transport.sendMail({
      // Gmail always sends from the logged-in address; only the display name is ours to choose.
      from: { name: mail.fromName.replace(/["\r\n]/g, ""), address: sender },
      to: mail.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    return true;
  } catch (error) {
    console.error("[email] could not send:", (error as { code?: string })?.code, explainMailError(error));
    return false;
  }
}
