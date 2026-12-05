import type { Project } from "@/lib/types";

/** Width we ask the screenshot service for. Anything much smaller is its placeholder. */
export const SCREENSHOT_WIDTH = 1200;

/**
 * A screenshot of a web page from WordPress.com's free mShots service (no account needed).
 * The first request for a new page returns a small "generating" image while it renders.
 */
export function screenshotUrl(pageUrl: string): string {
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(pageUrl)}?w=${SCREENSHOT_WIDTH}&h=750`;
}

/** The picture for a project: yours if uploaded, otherwise a screenshot of the live site. */
export function projectImage(
  project: Pick<Project, "image_url" | "live_url">,
): { src: string; isScreenshot: boolean } | null {
  if (project.image_url) return { src: project.image_url, isScreenshot: false };
  if (!project.live_url) return null;
  return { src: screenshotUrl(project.live_url), isScreenshot: true };
}

/** Repositories pushed to in the last 7 days, as GitHub ids and lower-case page addresses. */
export type ActiveRepos = { ids: number[]; urls: string[] };

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** The repositories (from GitHub's list, newest push first) that were pushed to within a week. */
export function activeThisWeek(
  repos: { id: number; html_url: string; pushed_at: string; archived: boolean }[],
  now = Date.now(),
): ActiveRepos {
  const recent = repos.filter((repo) => !repo.archived && now - Date.parse(repo.pushed_at) <= WEEK_MS);
  return { ids: recent.map((repo) => repo.id), urls: recent.map((repo) => normalizeRepoUrl(repo.html_url)) };
}

function normalizeRepoUrl(url: string): string {
  return url.trim().toLowerCase().replace(/\.git$/, "").replace(/\/+$/, "");
}

/** True when this project's repository was pushed to in the last 7 days. Matches by GitHub id, or by link for hand-added projects. */
export function isActiveThisWeek(
  project: Pick<Project, "github_repo_id" | "repo_url">,
  active: ActiveRepos | null | undefined,
): boolean {
  if (!active) return false;
  if (project.github_repo_id !== null && active.ids.includes(project.github_repo_id)) return true;
  return Boolean(project.repo_url) && active.urls.includes(normalizeRepoUrl(project.repo_url!));
}

export function isVercelUrl(url: string | null): boolean {
  if (!url) return false;
  try {
    return new URL(url).hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
}
