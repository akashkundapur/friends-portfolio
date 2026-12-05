import type { AvatarShape, AvatarStyle, Profile } from "@/lib/types";

/** Every cartoon style we offer, grouped for the picker. All are free DiceBear styles. */
export const AVATAR_GROUPS = [
  {
    label: "People",
    styles: {
      adventurer: "Adventurer",
      avataaars: "Avataaars",
      "big-ears": "Big ears",
      "big-smile": "Big smile",
      croodles: "Croodles",
      dylan: "Dylan",
      lorelei: "Lorelei",
      micah: "Micah",
      miniavs: "Miniavs",
      notionists: "Notionists",
      "open-peeps": "Open peeps",
      personas: "Personas",
      "toon-head": "Toon head",
    },
  },
  {
    label: "Playful",
    styles: {
      bottts: "Robots",
      "fun-emoji": "Fun emoji",
      "pixel-art": "Pixel art",
      thumbs: "Thumbs",
    },
  },
  {
    label: "Abstract",
    styles: {
      glass: "Glass",
      rings: "Rings",
      shapes: "Shapes",
    },
  },
] as const;

export const AVATAR_STYLE_LABELS: Record<string, string> = Object.assign(
  {},
  ...AVATAR_GROUPS.map((group) => group.styles),
);

/** The style names a person may pick (the photo option is separate). */
export const GENERATED_STYLES = Object.keys(AVATAR_STYLE_LABELS);

export const DEFAULT_AVATAR_STYLE = "adventurer";

/** Soft colours that sit well behind a cartoon, plus a dark one. "" means no background. */
export const AVATAR_BACKGROUNDS = [
  { value: "", label: "None" },
  { value: "accent", label: "Match my accent colour" },
  { value: "#fde68a", label: "Sunny" },
  { value: "#fbcfe8", label: "Blush" },
  { value: "#bfdbfe", label: "Sky" },
  { value: "#bbf7d0", label: "Mint" },
  { value: "#ddd6fe", label: "Lilac" },
  { value: "#fed7aa", label: "Peach" },
  { value: "#1f2937", label: "Midnight" },
] as const;

export const AVATAR_SHAPES: { value: AvatarShape; label: string }[] = [
  { value: "squircle", label: "Soft square" },
  { value: "circle", label: "Circle" },
  { value: "square", label: "Square" },
];

/** Tailwind classes for the frame around the big avatar in the hero. */
export function heroShapeClass(shape: AvatarShape | undefined): string {
  if (shape === "circle") return "rounded-full";
  if (shape === "square") return "rotate-3 rounded-2xl lg:rounded-3xl";
  return "rotate-3 rounded-[2.5rem] lg:rounded-[4rem]";
}

/** Tailwind radius for small avatars (preview cards, pickers). */
export function smallShapeClass(shape: AvatarShape | undefined): string {
  if (shape === "circle") return "rounded-full";
  if (shape === "square") return "rounded-lg";
  return "rounded-[28%]";
}

type AvatarSource = Pick<Profile, "avatar_style" | "avatar_seed" | "photo_url"> &
  Partial<Pick<Profile, "avatar_bg" | "accent_color">>;

/** "accent" follows the accent colour; a #rrggbb is used as is; anything else means none. */
export function resolveAvatarBackground(
  background: string | undefined,
  accent: string | undefined,
): string | null {
  const value = background === "accent" ? accent : background;
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value.slice(1).toLowerCase() : null;
}

/** Free avatar images from the DiceBear HTTP API (no key needed). */
export function dicebearUrl(
  style: AvatarStyle,
  seed: string,
  size = 256,
  format: "svg" | "png" = "svg",
  background: string | null = null,
): string {
  // Unknown names fall back so a stale value in the database can never produce a broken image.
  const name = Object.hasOwn(AVATAR_STYLE_LABELS, style) ? style : DEFAULT_AVATAR_STYLE;
  const bg = background ? `&backgroundColor=${background}` : "";
  return `https://api.dicebear.com/10.x/${name}/${format}?seed=${encodeURIComponent(seed)}&size=${size}${bg}`;
}

export function getAvatarUrl(profile: AvatarSource, size = 256, format: "svg" | "png" = "svg"): string {
  if (profile.avatar_style === "photo" && profile.photo_url) return profile.photo_url;
  const background = resolveAvatarBackground(profile.avatar_bg, profile.accent_color);
  return dicebearUrl(profile.avatar_style, profile.avatar_seed, size, format, background);
}
