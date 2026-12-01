/** Helpers for files kept in Supabase Storage. Safe to import on server and browser. */
import { SUPABASE_URL } from "@/lib/supabase/config";

export const BUCKETS = {
  avatars: { maxBytes: 2 * 1024 * 1024 },
  "project-images": { maxBytes: 2 * 1024 * 1024 },
  resumes: { maxBytes: 5 * 1024 * 1024 },
} as const;

export type Bucket = keyof typeof BUCKETS;

const publicPrefix = () => `${SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/`;

/** Splits one of our public file links into bucket and path. Null for any other link. */
export function parseStorageUrl(url: string | null | undefined): { bucket: Bucket; path: string } | null {
  if (!url?.startsWith(publicPrefix())) return null;

  const [bucket, ...rest] = url.slice(publicPrefix().length).split("?")[0].split("/");
  if (!(bucket in BUCKETS) || rest.length === 0) return null;

  return { bucket: bucket as Bucket, path: decodeURIComponent(rest.join("/")) };
}
