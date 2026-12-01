"use client";

import { BUCKETS, type Bucket } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

const EXTENSIONS: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

/** Uploads straight from the browser to Supabase Storage and returns the public link. */
export async function uploadToStorage(bucket: Bucket, file: Blob): Promise<string> {
  const extension = EXTENSIONS[file.type];
  if (!extension || (bucket === "resumes") !== (extension === "pdf")) {
    throw new Error(bucket === "resumes" ? "Please choose a PDF file." : "Please choose an image.");
  }
  const { maxBytes } = BUCKETS[bucket];
  if (file.size > maxBytes) {
    throw new Error(`That file is too big. The limit is ${maxBytes / 1024 / 1024} MB.`);
  }

  const supabase = createClient();
  const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
