/**
 * Validation shared by the dashboard forms (browser) and Server Actions (server).
 * The server re-validates everything: never trust what the browser sends.
 */
import * as z from "zod";
import { AVATAR_SHAPES, GENERATED_STYLES } from "@/lib/avatar";
import { SECTION_IDS } from "@/lib/sections";
import type { AboutStats } from "@/lib/types";

/** A cartoon style we offer, or the owner's own photo. */
export const AVATAR_STYLES: [string, ...string[]] = ["photo", ...GENERATED_STYLES];

export const THEMES = ["dark", "light"] as const;
export const SKILLS_STYLES = ["bento", "sphere"] as const;

const text = (max: number) =>
  z.string().trim().max(max, `Keep this under ${max} characters`);

const requiredText = (label: string, max: number) => text(max).min(1, `${label} is required`);

/** Adds https:// when someone types "github.com/me". Leaves other schemes for validation to reject. */
export function normalizeUrl(value: string): string {
  const url = value.trim();
  if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url)) return url;
  return `https://${url}`;
}

export function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Empty, or a real http(s) link. Rejecting other schemes blocks `javascript:` links. */
export const optionalUrl = z
  .string()
  .max(500, "That link is too long")
  .transform(normalizeUrl)
  .refine((value) => value === "" || isWebUrl(value), "Enter a full link, like https://example.com");

const optionalEmail = z
  .string()
  .trim()
  .refine((value) => value === "" || z.email().safeParse(value).success, "That isn't a valid email");

const stringList = (itemMax: number, maxItems: number) =>
  z
    .array(z.string().trim().max(itemMax, `Keep each line under ${itemMax} characters`))
    .max(maxItems, `Up to ${maxItems} entries`)
    .transform((items) => items.filter(Boolean));

/** How long the About text may be. Around 600 reads best; see the hint in the dashboard. */
export const BIO_MAX = 1500;

export const socialsSchema = z.object({
  github: optionalUrl,
  linkedin: optionalUrl,
  instagram: optionalUrl,
  x: optionalUrl,
  website: optionalUrl,
});

/** A whole number typed in a box. Blank means "not set"; anything else must be 0 to 99,999. */
const statNumber = z.preprocess(
  (value) => {
    if (value === null || value === undefined) return undefined;
    if (typeof value === "number") return value;
    // People type "40+" or "1,200". A trailing + and thousands commas are fine; anything else must
    // be an error the owner can see, never silently dropped.
    const text = String(value).replace(/[\s,]/g, "").replace(/\+$/, "");
    if (text === "") return undefined;
    return /^\d+$/.test(text) ? Number(text) : Number.NaN;
  },
  z
    .number("Enter a whole number, like 40")
    .int("Enter a whole number, like 40")
    .min(0, "Can't be negative")
    .max(99_999, "That's too large")
    .optional(),
);

export const aboutStatsSchema = z
  .object({
    projects: statNumber,
    skills: statNumber,
    achievements: statNumber,
    years: statNumber,
  })
  // Blank boxes are left out entirely, so a missing key always means "count it automatically".
  .transform((stats) => Object.fromEntries(Object.entries(stats).filter(([, value]) => value !== undefined)) as AboutStats);

export const profileSchema = z.object({
  name: requiredText("Your name", 80),
  role: text(80),
  tagline: text(160),
  location: text(80),
  bio: text(BIO_MAX),
  status_text: text(60).default(""),
  about_stats: aboutStatsSchema.default({}),
  fun_facts: stringList(140, 12),
  achievements: stringList(80, 20),
  socials: socialsSchema,
});

export const accentColor = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, "Pick a colour like #7c5cff")
  .transform((v) => v.toLowerCase());

export const avatarBackground = z
  .string()
  .regex(/^(accent|#[0-9a-f]{6})?$/i, "Pick one of the colours")
  .transform((v) => v.toLowerCase());

export const appearanceSchema = z.object({
  avatar_style: z.enum(AVATAR_STYLES),
  avatar_seed: requiredText("Avatar seed", 60),
  avatar_bg: avatarBackground.default(""),
  avatar_shape: z.enum(AVATAR_SHAPES.map((shape) => shape.value) as ["squircle", "circle", "square"]).default("squircle"),
  accent_color: accentColor,
  theme: z.enum(THEMES),
  skills_style: z.enum(SKILLS_STYLES),
  hidden_sections: z.array(z.enum(SECTION_IDS)).max(SECTION_IDS.length).default([]),
  hero_3d: z.boolean().default(true),
  theme_mobile: z.enum(THEMES).default("light"),
});

export const onboardingSchema = z.object({
  name: requiredText("Your name", 80),
  role: requiredText("Your role", 80),
  tagline: text(160),
  avatar_style: z.enum(AVATAR_STYLES),
  avatar_seed: requiredText("Avatar seed", 60),
  accent_color: accentColor,
});

/** Accepts "octocat" or a pasted "https://github.com/octocat". */
export const githubUsername = z
  .string()
  .trim()
  .transform((v) =>
    v.replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/^@/, "").replace(/\/.*$/, ""),
  )
  .refine(
    (v) => v === "" || /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(v),
    "That doesn't look like a GitHub username",
  );

export const settingsSchema = z.object({
  github_username: githubUsername,
  contact_email: optionalEmail,
});

export const skillSchema = z.object({
  name: requiredText("Skill name", 40),
  level: z.number().int().min(0).max(100),
  icon: text(8),
});

export const projectSchema = z.object({
  title: requiredText("Title", 80),
  description: text(1000),
  image_url: optionalUrl,
  tags: stringList(30, 12),
  live_url: optionalUrl,
  repo_url: optionalUrl,
  featured: z.boolean(),
});

export const experienceSchema = z.object({
  company: requiredText("Company", 80),
  role: requiredText("Role", 80),
  start_date: text(30),
  end_date: text(30),
  description: text(1000),
});

export const educationSchema = z.object({
  school: requiredText("School", 100),
  degree: text(120),
  year: text(40),
});

export const testimonialSchema = z.object({
  quote: requiredText("Quote", 600),
  author: requiredText("Name", 80),
  role: text(120),
  photo_url: optionalUrl,
});

export const COLLECTION_SCHEMAS = {
  skills: skillSchema,
  projects: projectSchema,
  experience: experienceSchema,
  education: educationSchema,
  testimonials: testimonialSchema,
} as const;

export type CollectionName = keyof typeof COLLECTION_SCHEMAS;

export const collectionName = z.enum(["skills", "projects", "experience", "education", "testimonials"]);

// ── Public contact form ──────────────────────────────────────────────────────

export const contactSchema = z.object({
  name: requiredText("Your name", 100),
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address")),
  subject: requiredText("Subject", 200),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(5000, "Keep this under 5000 characters"),
  /** Honeypot: hidden from people, so anything typed here came from a bot. */
  trap: z.string().max(200),
});

// ── Backup import ────────────────────────────────────────────────────────────

const sortOrder = z.number().int().min(0).max(10_000).default(0);

export const backupSchema = z.object({
  version: z.literal(1),
  profile: profileSchema.extend({
    ...appearanceSchema.shape,
    github_username: githubUsername,
    contact_email: optionalEmail,
    photo_url: optionalUrl.nullable(),
    resume_url: optionalUrl.nullable(),
  }),
  skills: z.array(skillSchema.extend({ sort_order: sortOrder })).max(200),
  projects: z
    .array(
      projectSchema.extend({
        image_url: optionalUrl.nullable(),
        live_url: optionalUrl.nullable(),
        repo_url: optionalUrl.nullable(),
        sort_order: sortOrder,
        source: z.enum(["manual", "github"]).default("manual"),
        github_repo_id: z.number().int().nullable().default(null),
        github_snapshot: z
          .object({
            title: z.string(),
            description: z.string(),
            tags: z.array(z.string()),
            repo_url: z.string(),
            live_url: z.string().nullable(),
          })
          .nullable()
          .default(null),
        stars: z.number().int().min(0).default(0),
      }),
    )
    .max(200),
  experience: z.array(experienceSchema.extend({ sort_order: sortOrder })).max(100),
  education: z.array(educationSchema.extend({ sort_order: sortOrder })).max(100),
  // Absent in backups made before testimonials existed; those leave your testimonials alone.
  testimonials: z
    .array(testimonialSchema.extend({ photo_url: optionalUrl.nullable(), sort_order: sortOrder }))
    .max(100)
    .optional(),
});
