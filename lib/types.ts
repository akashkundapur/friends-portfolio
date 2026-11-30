/**
 * Database row types. These mirror supabase/setup.sql — keep the two in step.
 * (Type aliases, not interfaces: the Supabase client's generics require it.)
 */
export type AvatarStyle = "adventurer" | "fun-emoji" | "notionists" | "photo";
export type ThemeMode = "dark" | "light";
export type SkillsStyle = "bento" | "sphere";
export type ProjectSource = "manual" | "github";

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
  accent_color: string;
  theme: ThemeMode;
  skills_style: SkillsStyle;
  socials: Socials;
  github_username: string;
  fun_facts: string[];
  achievements: string[];
  resume_url: string | null;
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
