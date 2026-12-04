"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import * as z from "zod";
import { check, ownerAction, removeStoredFile } from "@/lib/actions/owner-action";
import { COLLECTION_SCHEMAS, collectionName, type CollectionName } from "@/lib/schemas";
import type { ServerSupabase } from "@/lib/supabase/server";

const id = z.uuid();

/** The column holding an uploaded picture, for the lists that have one. */
const IMAGE_COLUMN = { projects: "image_url", testimonials: "photo_url" } as const;

/**
 * One set of actions serves all four lists. The table name is validated against a
 * fixed list and the values against that table's schema, so the untyped client is safe.
 */
const untyped = (supabase: ServerSupabase) => supabase as unknown as SupabaseClient;

/** Empty optional links are stored as NULL. */
function toRow(values: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      key.endsWith("_url") && value === "" ? null : value,
    ]),
  );
}

export async function saveItem(table: CollectionName, itemId: string | null, values: unknown) {
  return ownerAction(itemId ? "Saved ✅" : "Added ✅", async (supabase) => {
    const name = collectionName.parse(table);
    const row = toRow(COLLECTION_SCHEMAS[name].parse(values));
    const db = untyped(supabase);

    if (itemId) {
      const imageColumn = name === "projects" || name === "testimonials" ? IMAGE_COLUMN[name] : null;
      const previous = imageColumn
        ? (check(await db.from(name).select(imageColumn).eq("id", id.parse(itemId)).single()).data as Record<string, string | null> | null)?.[imageColumn]
        : null;
      check(await db.from(name).update(row).eq("id", id.parse(itemId)).select("id").single());
      if (imageColumn && previous && previous !== row[imageColumn]) {
        await removeStoredFile(supabase, previous);
      }
      return;
    }

    // New items go to the end of the list.
    const { data: last } = check(
      await db.from(name).select("sort_order").order("sort_order", { ascending: false }).limit(1),
    );
    const sort_order = (last?.[0]?.sort_order ?? -1) + 1;
    check(await db.from(name).insert({ ...row, sort_order }));
  });
}

export async function deleteItem(table: CollectionName, itemId: string) {
  return ownerAction("Deleted", async (supabase) => {
    const name = collectionName.parse(table);
    const { data } = check(
      await untyped(supabase).from(name).delete().eq("id", id.parse(itemId)).select(),
    );
    if (name === "projects" || name === "testimonials") {
      await removeStoredFile(supabase, data?.[0]?.[IMAGE_COLUMN[name]]);
    }
  });
}

export async function reorderItems(table: CollectionName, orderedIds: string[]) {
  return ownerAction("Order saved", async (supabase) => {
    const name = collectionName.parse(table);
    const ids = z.array(id).max(200).parse(orderedIds);
    await Promise.all(
      ids.map(async (rowId, index) =>
        check(await untyped(supabase).from(name).update({ sort_order: index }).eq("id", rowId)),
      ),
    );
  });
}
