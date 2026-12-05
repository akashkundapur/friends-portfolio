import "server-only";
import { revalidatePath } from "next/cache";
import * as z from "zod";
import { requireOwner } from "@/lib/auth";
import type { ServerSupabase } from "@/lib/supabase/server";
import { parseStorageUrl } from "@/lib/storage";

export type ActionResult = { ok: boolean; message: string };

/**
 * Thrown after most of a save went through but part of it could not be stored. It is shown to
 * the owner as it is written (red), and the public pages are still refreshed for what did save.
 */
export class PartialSaveError extends Error {}

/**
 * The shape of every dashboard mutation: confirm the owner, run the change, then
 * refresh the cached public pages so visitors see it within seconds.
 */
export async function ownerAction(
  successMessage: string,
  run: (supabase: ServerSupabase) => Promise<string | void>,
): Promise<ActionResult> {
  const { supabase } = await requireOwner();

  try {
    const message = await run(supabase);
    revalidatePath("/", "layout");
    return { ok: true, message: message ?? successMessage };
  } catch (error) {
    console.error("[dashboard action]", error);
    if (error instanceof PartialSaveError) {
      revalidatePath("/", "layout");
      return { ok: false, message: error.message };
    }
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return { ok: false, message: `${issue.path.join(" → ") || "Input"}: ${issue.message}` };
    }
    const detail = error instanceof Error ? error.message : "Unknown error";
    return { ok: false, message: `Couldn't save: ${detail}` };
  }
}

/** Throws when a Supabase call failed, so ownerAction reports it. */
export function check<T extends { error: { message: string } | null }>(result: T): T {
  if (result.error) throw new Error(result.error.message);
  return result;
}

/** Deletes a file we uploaded once nothing points at it. Ignores external links. */
export async function removeStoredFile(supabase: ServerSupabase, url: string | null | undefined) {
  const file = parseStorageUrl(url);
  if (file) await supabase.storage.from(file.bucket).remove([file.path]);
}
