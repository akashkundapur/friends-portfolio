import "server-only";
import { cache } from "react";
import { isMissingTable } from "@/lib/data/missing";
import { getMissingEnv } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { Education, Experience, Profile, Project, Skill, Testimonial } from "@/lib/types";

export type Portfolio = {
  profile: Profile;
  skills: Skill[];
  projects: Project[];
  experience: Experience[];
  education: Education[];
  testimonials: Testimonial[];
};

/** The profile for the layout (theme, colour, SEO). Never throws: null means "use defaults". */
export const getPublicProfile = cache(async (): Promise<Profile | null> => {
  if (getMissingEnv().length > 0) return null;
  const { data } = await createPublicClient().from("profile").select("*").eq("id", 1).maybeSingle();
  return data;
});

/**
 * Everything the public page shows. Returns null when the database isn't ready.
 *
 * Error handling matters here: during the build we return null so deploying never fails,
 * but while the site is live we throw, which makes Next.js keep serving the last good
 * page instead of replacing it with an empty one.
 */
export const getPortfolio = cache(async (): Promise<Portfolio | null> => {
  if (getMissingEnv().length > 0) return null;

  const db = createPublicClient();
  const [profile, skills, projects, experience, education, testimonials] = await Promise.all([
    db.from("profile").select("*").eq("id", 1).maybeSingle(),
    db.from("skills").select("*").order("sort_order").order("created_at"),
    db.from("projects").select("*").order("sort_order").order("created_at"),
    db.from("experience").select("*").order("sort_order").order("created_at"),
    db.from("education").select("*").order("sort_order").order("created_at"),
    db.from("testimonials").select("*").order("sort_order").order("created_at"),
  ]);

  // A portfolio whose owner hasn't re-run setup.sql yet has no testimonials table: not an error.
  const testimonialsMissing = isMissingTable(testimonials.error);
  const error = [profile, skills, projects, experience, education, testimonialsMissing ? null : testimonials]
    .find((r) => r?.error)?.error;
  if (error) {
    console.error("[portfolio]", error.message);
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
    throw new Error("Couldn't load the portfolio from Supabase.");
  }
  if (!profile.data) return null;

  return {
    profile: profile.data,
    skills: skills.data ?? [],
    projects: projects.data ?? [],
    experience: experience.data ?? [],
    education: education.data ?? [],
    testimonials: testimonials.data ?? [],
  };
});
