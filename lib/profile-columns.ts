/**
 * Profile options added after the first release. A portfolio whose database predates one of them
 * doesn't have the column yet, until the owner runs the newest supabase/setup.sql.
 * Each entry: what the dashboard calls it, and its default (meaning "the owner hasn't set it").
 */
export const NEWER_PROFILE_OPTIONS: Record<string, { label: string; defaultValue: unknown }> = {
  avatar_bg: { label: "avatar background", defaultValue: "" },
  avatar_shape: { label: "avatar shape", defaultValue: "squircle" },
  status_text: { label: "status badge", defaultValue: "" },
  hidden_sections: { label: "hidden sections", defaultValue: [] },
  hero_3d: { label: "hero 3D switch", defaultValue: true },
  theme_mobile: { label: "phone theme", defaultValue: "light" },
  about_stats: { label: "About numbers", defaultValue: {} },
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Splits what the owner submitted into what the database can store now, and the options it can't
 * (their column doesn't exist yet). An option still at its default isn't reported: nothing is lost.
 */
export function splitByColumns<T extends Record<string, unknown>>(
  existingRow: Record<string, unknown>,
  values: T,
): { known: Partial<T>; lost: string[] } {
  const known: Partial<T> = {};
  const lost: string[] = [];

  for (const [column, value] of Object.entries(values)) {
    if (column in existingRow) {
      (known as Record<string, unknown>)[column] = value;
      continue;
    }
    const option = NEWER_PROFILE_OPTIONS[column];
    if (option && !same(value, option.defaultValue)) lost.push(option.label);
  }
  return { known, lost };
}
