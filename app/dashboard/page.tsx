import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { OnboardingWizard } from "@/components/dashboard/onboarding-wizard";
import { PageHeader } from "@/components/dashboard/page-header";
import { Warnings } from "@/components/dashboard/warnings";
import { Button } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth";
import { getDashboardPortfolio } from "@/lib/data/dashboard";
import { getSetupWarnings } from "@/lib/setup-checks";

export default async function DashboardHome() {
  const { supabase } = await requireOwner();
  const [{ profile, skills, projects, experience, education }, warnings] = await Promise.all([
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
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
