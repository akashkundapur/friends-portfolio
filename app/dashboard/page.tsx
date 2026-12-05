import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { OnboardingWizard } from "@/components/dashboard/onboarding-wizard";
import { PageHeader } from "@/components/dashboard/page-header";
import { Warnings } from "@/components/dashboard/warnings";
import { Button } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth";
import { getDashboardPortfolio } from "@/lib/data/dashboard";
import { getSetupWarnings } from "@/lib/setup-checks";

/** Plain-language pointers to where each thing lives. */
const SHORTCUTS = [
  { emoji: "✍️", label: "My name, role and bio", where: "Profile", href: "/dashboard/profile#about-you" },
  { emoji: "🔗", label: "GitHub, LinkedIn and X links", where: "Profile → Social links", href: "/dashboard/profile#social-links" },
  { emoji: "🎲", label: "Fun facts (the flip cards)", where: "Profile → Fun facts", href: "/dashboard/profile#fun-facts" },
  { emoji: "📣", label: "The scrolling banner", where: "Profile → Scrolling banner", href: "/dashboard/profile#banner" },
  { emoji: "🚀", label: "Project pictures, links and tags", where: "Projects → pencil icon", href: "/dashboard/projects" },
  { emoji: "💼", label: "Work experience bullet points", where: "Experience → pencil icon", href: "/dashboard/experience" },
  { emoji: "🎨", label: "Photo, avatar style, colour and theme", where: "Avatar & Theme", href: "/dashboard/appearance" },
  { emoji: "💬", label: "Testimonials from other people", where: "Testimonials", href: "/dashboard/testimonials" },
  { emoji: "👁️", label: "Hide a section or the 3D hero", where: "Avatar & Theme → Sections", href: "/dashboard/appearance" },
  { emoji: "📄", label: "My resume PDF", where: "Profile → Resume", href: "/dashboard/profile#resume" },
] as const;

export default async function DashboardHome() {
  const { supabase } = await requireOwner();
  const [{ profile, skills, projects, experience, education, testimonials }, warnings] = await Promise.all([
    getDashboardPortfolio(supabase),
    getSetupWarnings(),
  ]);

  if (!profile.onboarded) {
    return (
      <>
        <Warnings warnings={warnings.filter((w) => !w.optional)} />
        <OnboardingWizard profile={profile} />
      </>
    );
  }

  const cards = [
    { href: "/dashboard/skills", label: "Skills", count: skills.length, emoji: "✨" },
    { href: "/dashboard/projects", label: "Projects", count: projects.length, emoji: "🚀" },
    { href: "/dashboard/experience", label: "Experience", count: experience.length, emoji: "💼" },
    { href: "/dashboard/education", label: "Education", count: education.length, emoji: "🎓" },
    { href: "/dashboard/testimonials", label: "Testimonials", count: testimonials.length, emoji: "💬" },
  ];

  return (
    <>
      <PageHeader
        title={`Hi ${profile.name === "Your Name" ? "there" : profile.name.split(" ")[0]} 👋`}
        description="Everything you save appears on your site within seconds."
        action={
          <Button asChild size="lg">
            <Link href="/" target="_blank">
              <ExternalLink aria-hidden /> View my site
            </Link>
          </Button>
        }
      />
      <Warnings warnings={warnings} />
      <section aria-labelledby="change-title" className="mb-8 rounded-3xl border bg-card p-5 sm:p-6">
        <h2 id="change-title" className="mb-4 text-xl font-bold">
          What do you want to change?
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SHORTCUTS.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-muted"
              >
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-lg">
                  {item.emoji}
                </span>
                <span>
                  <span className="block font-medium">{item.label}</span>
                  <span className="block text-sm text-muted-foreground">{item.where}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <li key={card.href}>
            <Link
              href={card.href}
              className="block rounded-2xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary"
            >
              <span aria-hidden className="text-2xl">
                {card.emoji}
              </span>
              <span className="mt-3 block text-3xl font-semibold tabular-nums">{card.count}</span>
              <span className="text-sm text-muted-foreground">{card.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
