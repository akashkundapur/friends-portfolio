import "server-only";
import { getMissingEnv, isEmailConfigured } from "@/lib/env";
import { isOwnerEmail } from "@/lib/owner";
import { createAdminClient } from "@/lib/supabase/admin";

/** `optional` warnings are nice-to-fix; the rest mean something is broken. */
export type SetupWarning = { title: string; detail: string; optional?: boolean };

/** Things that are configured wrongly in ways that only show up later. Owner-only. */
export async function getSetupWarnings(): Promise<SetupWarning[]> {
  const warnings: SetupWarning[] = [];
  if (getMissingEnv().length > 0) return warnings;

  const { data, error } = await createAdminClient()
    .from("settings")
    .select("owner_email")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    warnings.push({
      title: "The server key isn't working",
      detail: `Check SUPABASE_SERVICE_ROLE_KEY. Supabase said: ${error.message}`,
    });
  } else if (!isOwnerEmail(data?.owner_email)) {
    warnings.push({
      title: "Owner email mismatch: saving will fail",
      detail:
        "The email in your database is different from OWNER_EMAIL. Run supabase/setup.sql again with the right email on line 1.",
    });
  }

  if (!isEmailConfigured()) {
    warnings.push({
      title: "Email not set up yet",
      optional: true,
      detail:
        "Contact messages still arrive in your Messages tab. Add GMAIL_USER and GMAIL_APP_PASSWORD to also get them by email.",
    });
  }

  return warnings;
}
