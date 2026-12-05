import { PageHeader, Panel } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { ResumeUploader } from "@/components/dashboard/resume-uploader";
import { UpdateNeeded } from "@/components/dashboard/warnings";
import { requireOwner } from "@/lib/auth";
import { getDashboardProfile } from "@/lib/data/dashboard";

const JUMPS = [
  { href: "#about-you", label: "Name & bio" },
  { href: "#resume", label: "Resume" },
  { href: "#about-numbers", label: "About numbers" },
  { href: "#social-links", label: "GitHub, LinkedIn, X" },
  { href: "#fun-facts", label: "Fun facts" },
  { href: "#banner", label: "Scrolling banner" },
];

export default async function ProfilePage() {
  const { supabase } = await requireOwner();
  const profile = await getDashboardProfile(supabase);
  // What the About tiles show on their own, so the form can say what a blank box means.
  const [projects, skills] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("skills").select("id", { count: "exact", head: true }),
  ]);

  return (
    <>
      <PageHeader title="Profile" description="Who you are, in your own words." />
      {(profile.status_text === undefined || profile.about_stats === undefined) && (
        <div className="mb-5">
          <UpdateNeeded what="the status badge and About numbers" />
        </div>
      )}
      <nav aria-label="On this page" className="mb-5 flex flex-wrap gap-2">
        {JUMPS.map((jump) => (
          <a
            key={jump.href}
            href={jump.href}
            className="inline-flex h-10 items-center rounded-full border bg-card px-4 text-sm font-medium transition hover:border-primary"
          >
            {jump.label}
          </a>
        ))}
      </nav>
      <ProfileForm
        profile={profile}
        autoCounts={{ projects: projects.count ?? 0, skills: skills.count ?? 0, achievements: profile.achievements.length }}
        afterAbout={
          <Panel id="resume" title="Resume" description="A PDF up to 5 MB. Adds a “Download Resume” button.">
            <ResumeUploader url={profile.resume_url} />
          </Panel>
        }
      />
    </>
  );
}
