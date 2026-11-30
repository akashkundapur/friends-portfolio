import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";
import { SUPABASE_URL } from "./config";

/**
 * Supabase with the service role key: bypasses all database rules.
 * Only for trusted server code (contact form inserts, setup checks).
 */
export function createAdminClient() {
  return createClient<Database>(SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
