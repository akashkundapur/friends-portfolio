import "server-only";
import { getAvatarUrl } from "@/lib/avatar";
import { bioPlainText } from "@/lib/bio";
import type { Profile } from "@/lib/types";

/** The name to show in titles. Falls back to something neutral while the starter name is still in place. */
export function displayName(profile: Profile | null): string {
  const name = profile?.name?.trim();
  return name && name !== "Your Name" ? name : "Portfolio";
}

/** A short description for search results and link previews. */
export function describe(profile: Profile | null): string {
  if (!profile) return "A personal portfolio.";
  const text = profile.tagline.trim() || bioPlainText(profile.bio);
  if (!text) return `${displayName(profile)}'s portfolio.`;
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
}

/**
 * JSON that is safe to place inside a script tag. Every "<" becomes backslash-u-0-0-3-c, which
 * JSON readers turn back into "<", but which can never close the tag early. (The backslash is
 * built from its character code so this can't be undone by an escape-sequence slip.)
 */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, `${String.fromCharCode(92)}u003c`);
}

/** "#rrggbb" blended toward black by `amount` (0 = unchanged, 1 = black). */
export function darken(hex: string, amount: number): string {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  return `#${channels.map((c) => Math.round(c * (1 - amount)).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * The avatar as a data URI that the image generator can draw, or null.
 * It can only draw PNG, JPEG and SVG, and uploaded photos are WebP, so those are skipped
 * (the preview then shows the owner's initial instead of risking a failed image).
 */
export async function loadAvatarForImage(profile: Profile): Promise<string | null> {
  const url = getAvatarUrl(profile, 400, "png");
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000), next: { revalidate: 3600 } });
    const type = response.headers.get("content-type")?.split(";")[0] ?? "";
    if (!response.ok || !/^image\/(png|jpeg|svg\+xml)$/.test(type)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}
