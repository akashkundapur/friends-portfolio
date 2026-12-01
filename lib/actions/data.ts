"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { check, ownerAction } from "@/lib/actions/owner-action";
import { backupSchema } from "@/lib/schemas";

export async function resetToDummyData() {
  return ownerAction("Example content restored", async (supabase) => {
    check(await supabase.rpc("reset_to_dummy_data"));
  });
}

const LISTS = ["skills", "projects", "experience", "education"] as const;

/** Replaces the portfolio with the contents of a backup file. Messages are untouched. */
export async function importData(json: string) {
  return ownerAction("Backup imported 📦", async (supabase) => {
    if (json.length > 800_000) throw new Error("That file is too large to be a portfolio backup.");

    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      throw new Error("That file isn't valid JSON.");
    }
    // Everything is validated before anything is changed.
    const backup = backupSchema.parse(raw);
    const db = supabase as unknown as SupabaseClient;

    check(await db.from("profile").upsert({ id: 1, ...backup.profile, onboarded: true }));

    for (const table of LISTS) {
      // Insert the new rows first and delete the old ones only if that worked, so a
      // failure half-way never leaves a list empty.
      const { data: old } = check(await db.from(table).select("id"));
      const rows: Record<string, unknown>[] = backup[table].map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [
            key,
            key.endsWith("_url") && value === "" ? null : value,
          ]),
        ),
      );
      const oldIds = (old ?? []).map((row) => row.id as string);

      // github_repo_id is unique, so those links must be released before re-inserting.
      if (table === "projects" && oldIds.length) {
        check(await db.from(table).update({ github_repo_id: null }).in("id", oldIds));
      }
      if (rows.length) check(await db.from(table).insert(rows));
      if (oldIds.length) check(await db.from(table).delete().in("id", oldIds));
    }
  });
}
