import { PageHeader, Panel } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { ResumeUploader } from "@/components/dashboard/resume-uploader";
import { requireOwner } from "@/lib/auth";
import { getDashboardProfile } from "@/lib/data/dashboard";

export default async function ProfilePage() {
  const { supabase } = await requireOwner();
  const profile = await getDashboardProfile(supabase);

  return (
    <>
      <PageHeader title="Profile" description="Who you are, in your own words." />
      <div className="space-y-5">
        <Panel title="Resume" description="A PDF up to 5 MB. Adds a “Download Resume” button.">
          <ResumeUploader url={profile.resume_url} />
        </Panel>
        <ProfileForm profile={profile} />
      </div>
    </>
  );
}
