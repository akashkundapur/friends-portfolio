"use client";

import type { ReactNode } from "react";
import type { CollectionName } from "@/lib/schemas";
import type { Education, Experience, Project, Skill, Testimonial } from "@/lib/types";

export type FieldConfig = {
  name: string;
  label: string;
  kind: "text" | "textarea" | "slider" | "tags" | "switch" | "image";
  placeholder?: string;
  help?: string;
  /** For "image" fields: where the upload goes, its shape, and whether it is cropped round. */
  image?: { bucket: "avatars" | "project-images"; aspect: number; round?: boolean };
};

export type CollectionItem = Skill | Project | Experience | Education | Testimonial;

type CollectionConfig = {
  singular: string;
  emptyTitle: string;
  emptyHint: string;
  fields: FieldConfig[];
  defaults: Record<string, unknown>;
  title: (item: CollectionItem) => string;
  summary: (item: CollectionItem) => ReactNode;
  leading?: (item: CollectionItem) => ReactNode;
};

export const COLLECTIONS: Record<CollectionName, CollectionConfig> = {
  skills: {
    singular: "skill",
    emptyTitle: "No skills yet",
    emptyHint: "Add the tools and talents you want to show off.",
    fields: [
      { name: "name", label: "Skill", kind: "text", placeholder: "TypeScript" },
      {
        name: "icon",
        label: "Emoji",
        kind: "text",
        placeholder: "⚛️",
        help: "Optional. Press Windows key + . (or ⌃⌘Space on Mac) for the emoji picker.",
      },
      { name: "level", label: "Confidence", kind: "slider" },
    ],
    defaults: { name: "", icon: "", level: 70 },
    title: (item) => (item as Skill).name,
    summary: (item) => `${(item as Skill).level}% confidence`,
    leading: (item) => (item as Skill).icon || "✨",
  },
  projects: {
    singular: "project",
    emptyTitle: "No projects yet",
    emptyHint: "Add one by hand, or import from GitHub.",
    fields: [
      { name: "title", label: "Title", kind: "text", placeholder: "My awesome app" },
      {
        name: "description",
        label: "Description",
        kind: "textarea",
        placeholder: "What does it do, and why is it cool?",
      },
      {
        name: "image_url",
        label: "Cover image",
        kind: "image",
        help: "Optional. Without one we screenshot your live link automatically.",
      },
      { name: "tags", label: "Tags", kind: "tags", help: "Tools you used." },
      { name: "live_url", label: "Live link", kind: "text", placeholder: "https://my-app.vercel.app" },
      { name: "repo_url", label: "Code link", kind: "text", placeholder: "https://github.com/me/my-app" },
      { name: "featured", label: "Feature this project", kind: "switch", help: "Gets a bigger spotlight." },
    ],
    defaults: {
      title: "",
      description: "",
      image_url: "",
      tags: [],
      live_url: "",
      repo_url: "",
      featured: false,
    },
    title: (item) => (item as Project).title,
    summary: (item) => {
      const project = item as Project;
      return [project.featured && "⭐ Featured", project.source === "github" && "From GitHub", project.tags.join(", ")]
        .filter(Boolean)
        .join(" · ");
    },
  },
  experience: {
    singular: "experience",
    emptyTitle: "No experience yet",
    emptyHint: "Jobs, internships, freelance work and volunteering all count.",
    fields: [
      { name: "role", label: "Role", kind: "text", placeholder: "Frontend Intern" },
      { name: "company", label: "Company", kind: "text", placeholder: "Studio Mango" },
      { name: "start_date", label: "Started", kind: "text", placeholder: "Jan 2025" },
      { name: "end_date", label: "Ended", kind: "text", placeholder: "Jun 2025", help: "Leave empty if you still work there." },
      {
        name: "description",
        label: "What did you do?",
        kind: "textarea",
        placeholder: "Built the checkout page\nCut load time by 40%\nMentored two interns",
        help: "Press Enter for a new line. Each line becomes its own bullet point.",
      },
    ],
    defaults: { role: "", company: "", start_date: "", end_date: "", description: "" },
    title: (item) => `${(item as Experience).role} @ ${(item as Experience).company}`,
    summary: (item) => {
      const { start_date, end_date } = item as Experience;
      return [start_date, end_date || (start_date && "Present")].filter(Boolean).join(" – ");
    },
    leading: () => "💼",
  },
  education: {
    singular: "education",
    emptyTitle: "No education yet",
    emptyHint: "Add a school, university, bootcamp or course.",
    fields: [
      { name: "school", label: "School", kind: "text", placeholder: "State University" },
      { name: "degree", label: "Degree or course", kind: "text", placeholder: "B.Tech in Computer Science" },
      { name: "year", label: "Years", kind: "text", placeholder: "2021 – 2025" },
    ],
    defaults: { school: "", degree: "", year: "" },
    title: (item) => (item as Education).school,
    summary: (item) => [(item as Education).degree, (item as Education).year].filter(Boolean).join(" · "),
    leading: () => "🎓",
  },
  testimonials: {
    singular: "testimonial",
    emptyTitle: "No testimonials yet",
    emptyHint: "Ask a teacher, manager or teammate for one or two kind sentences, then add them here.",
    fields: [
      {
        name: "quote",
        label: "What they said",
        kind: "textarea",
        placeholder: "Ships quickly and cares about the details.",
        help: "One or two sentences read best. Up to 600 characters.",
      },
      { name: "author", label: "Their name", kind: "text", placeholder: "Alex Rivera" },
      {
        name: "role",
        label: "Their role and company",
        kind: "text",
        placeholder: "Engineering Manager, Bright Labs",
      },
      {
        name: "photo_url",
        label: "Their photo",
        kind: "image",
        help: "Optional, and only with their permission. Without one we show their first letter.",
        image: { bucket: "avatars", aspect: 1, round: true },
      },
    ],
    defaults: { quote: "", author: "", role: "", photo_url: "" },
    title: (item) => (item as Testimonial).author,
    summary: (item) => {
      const { quote } = item as Testimonial;
      return quote.length > 80 ? `${quote.slice(0, 80)}…` : quote;
    },
    leading: () => "💬",
  },
};
