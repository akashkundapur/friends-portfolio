import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { emailsPaused, hashIp, RATE_LIMIT, saveWithinLimit } from "@/lib/contact/rate-limit";
import { ownerEmail, visitorEmail } from "@/lib/email/templates";
import type { Mail } from "@/lib/email/send";
import { contactSchema } from "@/lib/schemas";
import type { Database } from "@/lib/types";

export type ContactResult = { ok: boolean; message: string };

type Dependencies = {
  db: SupabaseClient<Database>;
  /** The visitor's address as the host reports it, or null. */
  ip: string | null;
  /** Sends one email and says whether it worked. Injected so tests don't need Gmail. */
  send: (mail: Mail) => Promise<boolean>;
  /** Used when the owner hasn't set a contact email in Settings. */
  fallbackRecipient: string;
};

const THANKS = "Thanks! Your message is on its way. You'll get a reply by email.";

/**
 * The whole contact flow, in order: check the input, drop bots, save the message within the
 * visitor's rate limit, then try to send emails. Saving never depends on email.
 */
export async function submitContact(input: unknown, deps: Dependencies): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }
  const visitor = parsed.data;

  // The hidden field is invisible to people. Pretend it worked so bots learn nothing.
  if (visitor.trap) return { ok: true, message: THANKS };

  let outcome: "saved" | "limited";
  try {
    outcome = await saveWithinLimit(deps.db, {
      name: visitor.name,
      email: visitor.email,
      subject: visitor.subject,
      message: visitor.message,
      ip_hash: hashIp(deps.ip),
    });
  } catch (error) {
    console.error("[contact] could not save:", error instanceof Error ? error.message : error);
    return { ok: false, message: "Sorry, your message couldn't be saved. Please try again in a moment." };
  }

  if (outcome === "limited") {
    const minutes = RATE_LIMIT.windowMs / 60_000;
    return {
      ok: false,
      message: `You've sent ${RATE_LIMIT.max} messages already. Please wait about ${minutes} minutes before sending another.`,
    };
  }

  // Email is a bonus: the message is safe in the dashboard even if every send fails or is held back.
  if (await emailsPaused(deps.db)) return { ok: true, message: THANKS };

  const { data: profile } = await deps.db
    .from("profile")
    .select("name, contact_email, accent_color")
    .eq("id", 1)
    .maybeSingle();
  const brand = { name: profile?.name || "Portfolio", accent: profile?.accent_color || "#7c5cff" };

  const toOwner = ownerEmail({ visitor, brand });
  // Fixed wording only: see visitorEmail for why nothing the visitor typed may appear in it.
  const toVisitor = visitorEmail({ brand });
  await Promise.allSettled([
    deps.send({
      ...toOwner,
      to: profile?.contact_email || deps.fallbackRecipient,
      replyTo: visitor.email,
      fromName: `${visitor.name} via ${brand.name}`,
    }),
    deps.send({ ...toVisitor, to: visitor.email, fromName: brand.name }),
  ]);

  return { ok: true, message: THANKS };
}
