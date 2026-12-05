"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { check, ownerAction } from "@/lib/actions/owner-action";
import { backupSchema } from "@/lib/schemas";

export async function resetToDummyData() {
  return ownerAction("Example content restored", async (supabase) => {
    check(await supabase.rpc("reset_to_dummy_data"));
  });
}

const LISTS = ["skills", "projects", "experience", "education", "testimonials"] as const;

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

    // Options a portfolio's database doesn't have yet (setup.sql not re-run) are left out.
    const { data: existing } = check(await db.from("profile").select("*").eq("id", 1).maybeSingle());
    const profileRow = existing
      ? Object.fromEntries(Object.entries(backup.profile).filter(([column]) => column in existing))
      : backup.profile;
    check(await db.from("profile").upsert({ id: 1, ...profileRow, onboarded: true }));

    for (const table of LISTS) {
      const incoming = backup[table];
      if (!incoming) continue; // an older backup has no testimonials: keep the ones you have
      // Insert the new rows first and delete the old ones only if that worked, so a
      // failure half-way never leaves a list empty.
      const { data: old } = check(await db.from(table).select("id"));
      const rows: Record<string, unknown>[] = incoming.map((row) =>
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
