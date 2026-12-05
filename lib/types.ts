/**
 * Database row types. These mirror supabase/setup.sql — keep the two in step.
 * (Type aliases, not interfaces: the Supabase client's generics require it.)
 */
/** A DiceBear style name (see lib/avatar.ts) or "photo". */
export type AvatarStyle = string;
export type AvatarShape = "squircle" | "circle" | "square";
export type ThemeMode = "dark" | "light";
export type SkillsStyle = "bento" | "sphere";
export type ProjectSource = "manual" | "github";

/** Numbers the owner typed for the About tiles. A missing key means "count it automatically". */
export type AboutStats = {
  projects?: number;
  skills?: number;
  achievements?: number;
  years?: number;
};

export type Socials = {
  github?: string;
  linkedin?: string;
  instagram?: string;
  x?: string;
  website?: string;
};

export type Profile = {
  id: number;
  name: string;
  tagline: string;
  role: string;
  location: string;
  bio: string;
  contact_email: string;
  avatar_style: AvatarStyle;
  avatar_seed: string;
  photo_url: string | null;
  /** "" (none), "accent" (follows the accent colour) or a #rrggbb colour behind the cartoon. */
  avatar_bg: string;
  avatar_shape: AvatarShape;
  accent_color: string;
  theme: ThemeMode;
  skills_style: SkillsStyle;
  socials: Socials;
  github_username: string;
  fun_facts: string[];
  achievements: string[];
  resume_url: string | null;
  /** Short badge above the name, e.g. "Open to work". Empty hides it. */
  status_text: string;
  /** Sections the owner switched off (ids from lib/sections.ts). */
  hidden_sections: string[];
  /** Whether computers with a graphics card get the 3D hero scene. */
  hero_3d: boolean;
  /** What first-time visitors on a phone see. `theme` is the same for computers. */
  theme_mobile: ThemeMode;
  about_stats: AboutStats;
  onboarded: boolean;
  updated_at: string;
};

export type Skill = {
  id: string;
  name: string;
  level: number;
  icon: string;
  sort_order: number;
  created_at: string;
};

/** The GitHub-owned fields of a project, as they looked at the last sync. */
export type GithubSnapshot = {
  title: string;
  description: string;
  tags: string[];
  repo_url: string;
  live_url: string | null;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  tags: string[];
  live_url: string | null;
  repo_url: string | null;
  featured: boolean;
  source: ProjectSource;
  github_repo_id: number | null;
  github_snapshot: GithubSnapshot | null;
  stars: number;
  sort_order: number;
  created_at: string;
};

export type Experience = {
  id: string;
  company: string;
  role: string;
  start_date: string;
  end_date: string;
  description: string;
  sort_order: number;
  created_at: string;
};

export type Education = {
  id: string;
  school: string;
  degree: string;
  year: string;
  sort_order: number;
  created_at: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  author: string;
  role: string;
  photo_url: string | null;
  sort_order: number;
  created_at: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  ip_hash: string;
  is_read: boolean;
  created_at: string;
};

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      settings: Table<{ id: number; owner_email: string }, "owner_email">;
      profile: Table<Profile, never>;
      skills: Table<Skill, "name">;
      projects: Table<Project, "title">;
      experience: Table<Experience, "company" | "role">;
      education: Table<Education, "school">;
      testimonials: Table<Testimonial, "quote" | "author">;
      contact_messages: Table<ContactMessage, "name" | "email" | "message">;
    };
    Views: Record<never, never>;
    Functions: {
      reset_to_dummy_data: { Args: Record<PropertyKey, never>; Returns: undefined };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
