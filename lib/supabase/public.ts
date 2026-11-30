import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";

/** Cache lifetime for public content. Dashboard saves refresh it immediately. */
export const PUBLIC_REVALIDATE_SECONDS = 60;

/**
 * Cookie-free anonymous client for the public site. Because it never reads cookies,
 * pages that use it can be pre-rendered and served from the cache.
 */
export function createPublicClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          next: { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: ["portfolio"] },
        }),
    },
  });
}
