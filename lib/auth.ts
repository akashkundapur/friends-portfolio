import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getMissingEnv } from "@/lib/env";
import { isOwnerEmail } from "@/lib/owner";
import { createClient } from "@/lib/supabase/server";

/** The signed-in owner, or null. Verified with Supabase, not just read from the cookie. */
export const getOwner = cache(async () => {
  // Pages still run while the layout shows the setup screen, so don't touch Supabase yet.
  if (getMissingEnv().length > 0) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user && isOwnerEmail(user.email) ? { user, supabase } : null;
});

/**
 * Call at the top of every dashboard page and Server Action. Server Actions are public
 * HTTP endpoints, so the proxy guard alone is not enough.
 */
export async function requireOwner() {
  const owner = await getOwner();
  if (!owner) redirect("/login");
  return owner;
}
