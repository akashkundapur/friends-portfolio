"use server";

import * as z from "zod";
import { check, ownerAction, removeStoredFile } from "@/lib/actions/owner-action";
import { appearanceSchema, onboardingSchema, profileSchema, settingsSchema } from "@/lib/schemas";
import { parseStorageUrl } from "@/lib/storage";
import type { ServerSupabase } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

async function updateProfile(supabase: ServerSupabase, values: Partial<Profile>) {
  // A database created before a newer option existed doesn't have that column yet. Skip those
  // options instead of failing the whole save; the dashboard tells the owner to run setup.sql.
  const { data: row } = check(await supabase.from("profile").select("*").eq("id", 1).single());
  const known: Partial<Profile> = Object.fromEntries(
    Object.entries(values).filter(([column]) => row !== null && column in row),
  );

  // `.single()` turns "no row was updated" into an error instead of silent success.
  check(await supabase.from("profile").update(known).eq("id", 1).select("id").single());
}

export async function saveProfile(input: z.input<typeof profileSchema>) {
  return ownerAction("Profile saved ✨", async (supabase) => {
    await updateProfile(supabase, profileSchema.parse(input));
  });
}

export async function saveAppearance(input: z.input<typeof appearanceSchema>) {
  return ownerAction("New look saved 🎨", async (supabase) => {
    await updateProfile(supabase, appearanceSchema.parse(input));
  });
}

export async function saveSettings(input: z.input<typeof settingsSchema>) {
  return ownerAction("Settings saved", async (supabase) => {
    await updateProfile(supabase, settingsSchema.parse(input));
  });
}

export async function completeOnboarding(input: z.input<typeof onboardingSchema>) {
  return ownerAction("You're all set 🎉", async (supabase) => {
    await updateProfile(supabase, { ...onboardingSchema.parse(input), onboarded: true });
  });
}

export async function skipOnboarding() {
  return ownerAction("You can edit everything from the tabs", async (supabase) => {
    await updateProfile(supabase, { onboarded: true });
  });
}

const fileTargets = {
  photo_url: "avatars",
  resume_url: "resumes",
} as const;

/** Points the profile at a freshly uploaded photo or resume (or removes it with null). */
export async function setProfileFile(field: keyof typeof fileTargets, url: string | null) {
  const label = field === "photo_url" ? "Photo" : "Resume";

  return ownerAction(url ? `${label} uploaded` : `${label} removed`, async (supabase) => {
    const column = z.enum(["photo_url", "resume_url"]).parse(field);
    if (url !== null && parseStorageUrl(url)?.bucket !== fileTargets[column]) {
      throw new Error("That file isn't from this portfolio's storage.");
    }

    const { data } = check(await supabase.from("profile").select(column).eq("id", 1).single());
    const previous = (data as Partial<Profile> | null)?.[column];

    await updateProfile(supabase, {
      [column]: url,
      // Uploading a photo switches the avatar to it; removing it switches back.
      ...(column === "photo_url" ? { avatar_style: url ? "photo" : "adventurer" } : {}),
    });
    if (previous !== url) await removeStoredFile(supabase, previous);
  });
}
