/**
 * The parts of the public page an owner can switch off from Avatar & Theme.
 * The hero and the contact form always stay, so a visitor can always reach you.
 */
export const HIDEABLE_SECTIONS = [
  { id: "about", label: "About me", hint: "Bio, stats and fun facts" },
  { id: "skills", label: "Skills", hint: "Rings or tag sphere" },
  { id: "projects", label: "Projects", hint: "Your work" },
  { id: "github", label: "GitHub", hint: "Stats, languages and activity" },
  { id: "journey", label: "Experience & education", hint: "The timeline" },
  { id: "testimonials", label: "Testimonials", hint: "Kind words from others" },
  { id: "achievements", label: "Scrolling banner", hint: "The strip of wins" },
] as const;

export type SectionId = (typeof HIDEABLE_SECTIONS)[number]["id"];

export const SECTION_IDS = HIDEABLE_SECTIONS.map((section) => section.id) as [SectionId, ...SectionId[]];

/** True unless the owner switched this section off. Tolerates a database without the column yet. */
export function isSectionShown(hidden: string[] | undefined, id: SectionId): boolean {
  return !(hidden ?? []).includes(id);
}
