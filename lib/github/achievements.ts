import "server-only";
import { GITHUB_USERNAME } from "@/lib/github/rest";

/** One of the badges shown on a GitHub profile (Pull Shark, YOLO, Quickdraw...). */
export type GithubAchievement = {
  slug: string;
  name: string;
  /** "bronze", "silver" or "gold" for badges that have levels, otherwise null. */
  tier: "bronze" | "silver" | "gold" | null;
  image: string;
  url: string;
};

const BADGE_IMAGE = /<img\b[^>]*\bclass="[^"]*achievement-badge-sidebar[^"]*"[^>]*>/g;
const MAX_BADGES = 24;

function attribute(tag: string, name: string): string | null {
  return new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? null;
}

function decode(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&#0*39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

/**
 * Reads the achievement badges out of a GitHub profile page. GitHub has no official API for
 * them, so this depends on the page's markup. It is deliberately strict about what it accepts
 * (badge images from GitHub's own asset host only) and returns an empty list if nothing matches.
 */
export function parseAchievements(html: string, username: string): GithubAchievement[] {
  const found = new Map<string, GithubAchievement>();

  for (const tag of html.match(BADGE_IMAGE) ?? []) {
    const label = attribute(tag, "alt");
    const source = attribute(tag, "src");
    if (!label || !source) continue;

    let image: URL;
    try {
      image = new URL(decode(source));
    } catch {
      continue;
    }
    if (image.protocol !== "https:" || image.hostname !== "github.githubassets.com") continue;

    const name = decode(label).replace(/^Achievement:\s*/i, "").trim().slice(0, 60);
    const slug =
      /\/achievements\/([a-z0-9-]+)\//.exec(attribute(tag, "data-hovercard-url") ?? "")?.[1] ??
      name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!name || !slug || found.has(slug)) continue; // the page lists each badge twice (wide and narrow layouts)

    const tier = /-(bronze|silver|gold)-/.exec(image.pathname)?.[1] as GithubAchievement["tier"] | undefined;
    found.set(slug, {
      slug,
      name,
      tier: tier ?? null,
      image: image.href,
      url: `https://github.com/${username}?achievement=${slug}&tab=achievements`,
    });
    if (found.size >= MAX_BADGES) break;
  }

  return [...found.values()];
}

/** The owner's GitHub achievements, cached for an hour. Never throws: no badges means an empty list. */
export async function getGithubAchievements(username: string): Promise<GithubAchievement[]> {
  if (!GITHUB_USERNAME.test(username)) return [];

  try {
    const response = await fetch(`https://github.com/${username}`, {
      headers: { Accept: "text/html", "User-Agent": "portfolio-template" },
      signal: AbortSignal.timeout(10_000),
      next: { revalidate: 3600, tags: ["github"] },
    });
    if (!response.ok) return [];
    return parseAchievements(await response.text(), username);
  } catch {
    return [];
  }
}
