/**
 * Postgres / PostgREST codes meaning "that table or column doesn't exist (yet)". They appear
 * when the code is newer than the database, i.e. the owner hasn't run supabase/setup.sql again.
 */
const MISSING = new Set(["42P01", "42703", "PGRST204", "PGRST205"]);

export const isMissingTable = (error: { code?: string } | null | undefined): boolean =>
  Boolean(error?.code && MISSING.has(error.code));
