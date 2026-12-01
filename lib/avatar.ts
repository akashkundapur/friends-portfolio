import type { AvatarStyle, Profile } from "@/lib/types";

export const AVATAR_STYLE_LABELS: Record<Exclude<AvatarStyle, "photo">, string> = {
  adventurer: "Adventurer",
  "fun-emoji": "Fun emoji",
  notionists: "Notionists",
};

/** Free avatar images from the DiceBear HTTP API (no key needed). */
export function dicebearUrl(
  style: AvatarStyle,
  seed: string,
  size = 256,
  format: "svg" | "png" = "svg",
): string {
  const name = style === "photo" ? "adventurer" : style;
  return `https://api.dicebear.com/10.x/${name}/${format}?seed=${encodeURIComponent(seed)}&size=${size}`;
}

export function getAvatarUrl(
  profile: Pick<Profile, "avatar_style" | "avatar_seed" | "photo_url">,
  size = 256,
  format: "svg" | "png" = "svg",
): string {
  if (profile.avatar_style === "photo" && profile.photo_url) return profile.photo_url;
  return dicebearUrl(profile.avatar_style, profile.avatar_seed, size, format);
}
