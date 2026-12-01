"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { setProfileFile } from "@/lib/actions/profile";
import { uploadToStorage } from "@/lib/upload";

export function ResumeUploader({ url }: { url: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { pending, run } = useAction();
  const busy = uploading || pending;

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const publicUrl = await uploadToStorage("resumes", file);
      run(() => setProfileFile("resume_url", publicUrl));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 text-sm font-medium underline underline-offset-4"
        >
          <FileText aria-hidden className="size-4" /> View current resume
        </a>
      )}
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) upload(file);
        }}
      />
      <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 aria-hidden className="animate-spin" /> : <Upload aria-hidden />}
        {url ? "Replace PDF" : "Upload PDF"}
      </Button>
      {url && (
        <Button
          type="button"
          variant="ghost"
          disabled={busy}
          onClick={() => run(() => setProfileFile("resume_url", null))}
        >
          <Trash2 aria-hidden /> Remove
        </Button>
      )}
    </div>
  );
}
