import "server-only";
import { isMissingTable } from "@/lib/data/missing";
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

  // The code may be newer than the database (after "Sync fork"). Probe for the newest pieces.
  const db = createAdminClient();
  const [newColumns, newTable] = await Promise.all([
    db.from("profile").select("hero_3d, theme_mobile, about_stats, avatar_bg, avatar_shape, status_text, hidden_sections").limit(1),
    db.from("testimonials").select("id").limit(1),
  ]);
  if (isMissingTable(newColumns.error) || isMissingTable(newTable.error)) {
    warnings.push({
      title: "Your database needs a quick update",
      detail:
        "Newer features (testimonials, avatar options, the status badge, hiding sections, phone theme, About numbers) need a database update. Open Supabase → SQL Editor → New query, paste the latest supabase/setup.sql and click Run. On line 1, replace ONLY you@example.com with your email and leave 'portfolio.owner_email' as it is. It only adds things and never overwrites your content.",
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
