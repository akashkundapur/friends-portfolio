import Link from "next/link";
import { Suspense } from "react";
import { About, type Stat } from "@/components/sections/about";
import { Achievements } from "@/components/sections/achievements";
import { Contact } from "@/components/sections/contact";
import { LazyCommandPalette } from "@/components/providers/lazy-command-palette";
import { CustomCursor } from "@/components/providers/custom-cursor";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { Footer } from "@/components/sections/footer";
import { GithubSection } from "@/components/sections/github-section";
import { Hero } from "@/components/sections/hero";
import { LoadingScreen } from "@/components/sections/loading-screen";
import { Projects } from "@/components/sections/projects";
import { SiteHeader, type NavLink } from "@/components/sections/site-header";
import { Skills } from "@/components/sections/skills";
import { Testimonials } from "@/components/sections/testimonials";
import { Timeline } from "@/components/sections/timeline";
import { getPortfolio } from "@/lib/data/portfolio";
import { getMissingEnv, getSiteUrl } from "@/lib/env";
import { getGithubSummary } from "@/lib/github/summary";
import { isActiveThisWeek } from "@/lib/projects";
import { describe, displayName, jsonForScript } from "@/lib/seo";
import { isSectionShown, type SectionId } from "@/lib/sections";

// Rebuilt at most once a minute; dashboard saves refresh it immediately.
export const revalidate = 60;

function NotReady() {
  return (
    <main className="aurora relative grid min-h-svh place-items-center overflow-hidden px-5 text-center">
      <div className="glass max-w-md space-y-4 rounded-3xl p-8">
        <p aria-hidden className="text-5xl">
          🌱
        </p>
        <h1 className="text-3xl font-extrabold">This portfolio is almost ready</h1>
        <p className="text-muted-foreground">
          Owner: run <code className="font-mono">supabase/setup.sql</code> in the Supabase SQL
          Editor, check your keys, then reload this page in a minute.
        </p>
        <Link href="/login" className="inline-block font-semibold underline underline-offset-4">
          Owner login
        </Link>
      </div>
    </main>
  );
}

export default async function HomePage() {
  // The layout shows the setup screen in this case.
  if (getMissingEnv().length > 0) return null;

  const portfolio = await getPortfolio();
  if (!portfolio) return <NotReady />;

  const { profile, skills, projects, experience, education, testimonials } = portfolio;
  // Sections the owner switched off in Avatar & Theme (and empty ones) are left out of the page and the menu.
  const shown = (id: SectionId) => isSectionShown(profile.hidden_sections, id);
  // Hidden (null) when there's no username, no such user, or GitHub is unreachable.
  const github = await getGithubSummary(profile.github_username).catch(() => null);
  const hasJourney = shown("journey") && (experience.length > 0 || education.length > 0);
  const hasTestimonials = shown("testimonials") && testimonials.length > 0;
  const hasBanner = shown("achievements") && profile.achievements.length > 0;
  const showGithub = shown("github") ? github : null;
  // Worked out here so only a few short ids travel to the browser, not GitHub's whole list.
  const activeProjectIds = projects
    .filter((project) => isActiveThisWeek(project, github?.active))
    .map((project) => project.id);
  // A number typed in Profile → "Numbers on your About section" wins; a blank one counts automatically.
  const typed = profile.about_stats ?? {};
  const stats: Stat[] = [
    { label: "Projects", value: typed.projects ?? projects.length },
    { label: "Skills", value: typed.skills ?? skills.length },
    { label: "Achievements", value: typed.achievements ?? profile.achievements.length },
    { label: "Years of experience", value: typed.years ?? 0, plus: true },
  ].filter((stat) => stat.value > 0);
  const hasAbout = shown("about") && (Boolean(profile.bio) || profile.fun_facts.length > 0);
  const hasSkills = shown("skills") && skills.length > 0;
  const hasProjects = shown("projects") && projects.length > 0;

  const links: NavLink[] = [
    hasAbout && { id: "about", label: "About" },
    hasSkills && { id: "skills", label: "Skills" },
    hasProjects && { id: "projects", label: "Projects" },
    showGithub && { id: "github", label: "GitHub" },
    hasJourney && { id: "journey", label: "Journey" },
    hasTestimonials && { id: "testimonials", label: "Testimonials" },
    { id: "contact", label: "Contact" },
  ].filter((link) => !!link);

  const webLinks = Object.values(profile.socials).filter((url): url is string =>
    /^https?:\/\//i.test(url ?? ""),
  );
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: displayName(profile),
    jobTitle: profile.role || undefined,
    description: describe(profile),
    url: getSiteUrl(),
    image: profile.photo_url ?? undefined,
    homeLocation: profile.location ? { "@type": "Place", name: profile.location } : undefined,
    sameAs: webLinks.length > 0 ? webLinks : undefined,
  };

  return (
    <div className="grain overflow-x-clip">
      {/* "<" is escaped so nothing in the data can close the script tag early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonForScript(structuredData) }}
      />
      <LoadingScreen name={profile.name} />
      <SmoothScroll />
      <CustomCursor />
      <LazyCommandPalette
        sections={[{ id: "home", label: "Top" }, ...links]}
        resumeUrl={profile.resume_url}
        email={profile.contact_email}
        github={profile.socials.github ?? null}
        linkedin={profile.socials.linkedin ?? null}
        x={profile.socials.x ?? null}
      />
      <a
        href="#main"
        className="sr-only rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>
      <SiteHeader name={profile.name} links={links} />
      <main id="main">
        <Hero profile={profile} />
        {/* Each section sits in its own Suspense boundary. Nothing suspends, but it lets React
            hydrate the page one section at a time instead of in a single long task. */}
        {hasAbout && (
          <Suspense>
            <About profile={profile} stats={stats} />
          </Suspense>
        )}
        {hasSkills && (
          <Suspense>
            <Skills skills={skills} style={profile.skills_style} />
          </Suspense>
        )}
        {hasProjects && (
          <Suspense>
            <Projects projects={projects} activeIds={activeProjectIds} />
          </Suspense>
        )}
        {showGithub && (
          <Suspense>
            <GithubSection summary={showGithub} />
          </Suspense>
        )}
        {hasJourney && (
          <Suspense>
            <Timeline experience={experience} education={education} />
          </Suspense>
        )}
        {hasTestimonials && (
          <Suspense>
            <Testimonials items={testimonials} />
          </Suspense>
        )}
        {hasBanner && (
          <Suspense>
            <Achievements achievements={profile.achievements} />
          </Suspense>
        )}
        <Suspense>
          <Contact profile={profile} />
        </Suspense>
      </main>
      <Suspense>
        <Footer name={profile.name} />
      </Suspense>
    </div>
  );
}
