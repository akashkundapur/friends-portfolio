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

export function isVercelUrl(url: string | null): boolean {
  if (!url) return false;
  try {
    return new URL(url).hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
}
