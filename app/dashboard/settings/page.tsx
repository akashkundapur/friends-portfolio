import { PageHeader } from "@/components/dashboard/page-header";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { Warnings } from "@/components/dashboard/warnings";
import { requireOwner } from "@/lib/auth";
import { getDashboardProfile } from "@/lib/data/dashboard";
import { isEmailConfigured } from "@/lib/env";
import { getSetupWarnings } from "@/lib/setup-checks";

export default async function SettingsPage() {
  const { supabase } = await requireOwner();
  const [profile, warnings] = await Promise.all([
    getDashboardProfile(supabase),
    getSetupWarnings(),
  ]);

  return (
    <>
      <PageHeader title="Settings" description="Connections, backups and starting over." />
      <Warnings warnings={warnings} />
      <SettingsForm
        emailConfigured={isEmailConfigured()}
        values={{
          github_username: profile.github_username,
          contact_email: profile.contact_email,
        }}
      />
    </>
  );
}
