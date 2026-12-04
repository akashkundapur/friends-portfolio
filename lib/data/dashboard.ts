import "server-only";
import { cache } from "react";
import type { ServerSupabase } from "@/lib/supabase/server";

export class DatabaseNotReadyError extends Error {
  constructor(detail: string) {
    super(`Database not ready: ${detail}`);
    this.name = "DatabaseNotReadyError";
  }
}

export const getDashboardProfile = cache(async (supabase: ServerSupabase) => {
  const { data, error } = await supabase.from("profile").select("*").eq("id", 1).maybeSingle();
  if (error || !data) throw new DatabaseNotReadyError(error?.message ?? "no profile row");
  return data;
});

/** Everything on the portfolio, read as the owner (never cached). */
export async function getDashboardPortfolio(supabase: ServerSupabase) {
  const [profile, skills, projects, experience, education, testimonials] = await Promise.all([
    getDashboardProfile(supabase),
    supabase.from("skills").select("*").order("sort_order").order("created_at"),
    supabase.from("projects").select("*").order("sort_order").order("created_at"),
    supabase.from("experience").select("*").order("sort_order").order("created_at"),
    supabase.from("education").select("*").order("sort_order").order("created_at"),
    // Missing until setup.sql is run again; the dashboard says so instead of failing.
    supabase.from("testimonials").select("*").order("sort_order").order("created_at"),
  ]);

  const failed = [skills, projects, experience, education].find((r) => r.error);
  if (failed?.error) throw new DatabaseNotReadyError(failed.error.message);

  return {
    profile,
    skills: skills.data ?? [],
    projects: projects.data ?? [],
    experience: experience.data ?? [],
    education: education.data ?? [],
    testimonials: testimonials.data ?? [],
  };
}
