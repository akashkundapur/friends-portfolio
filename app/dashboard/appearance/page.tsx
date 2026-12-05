import { AppearanceForm } from "@/components/dashboard/appearance-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { UpdateNeeded } from "@/components/dashboard/warnings";
import { requireOwner } from "@/lib/auth";
import { getDashboardProfile } from "@/lib/data/dashboard";

export default async function AppearancePage() {
  const { supabase } = await requireOwner();
  const profile = await getDashboardProfile(supabase);

  return (
    <>
      <PageHeader title="Avatar & Theme" description="Try things out. The preview updates as you go." />
      {profile.hero_3d === undefined && (
        <div className="mb-5">
          <UpdateNeeded what="the newer look options (backgrounds, frames, hiding sections)" />
        </div>
      )}
      <AppearanceForm profile={profile} />
    </>
  );
}
