"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Mail, RotateCcw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type * as z from "zod";
import { SubmitButton, TextField } from "@/components/dashboard/form-fields";
import { Panel } from "@/components/dashboard/page-header";
import { useAction } from "@/components/dashboard/use-action";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { importData, resetToDummyData } from "@/lib/actions/data";
import { sendTestEmail } from "@/lib/actions/email";
import { saveSettings } from "@/lib/actions/profile";
import { settingsSchema } from "@/lib/schemas";

type Values = z.input<typeof settingsSchema>;

type Pending = { kind: "reset" } | { kind: "import"; json: string; name: string };

export function SettingsForm({ values, emailConfigured }: { values: Values; emailConfigured: boolean }) {
  const { pending, run } = useAction();
  const [confirming, setConfirming] = useState<Pending | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const form = useForm<Values>({
    resolver: zodResolver(settingsSchema),
    values,
    resetOptions: { keepDirtyValues: true },
  });

  const pickBackup = async (file: File) => {
    if (file.size > 800_000) {
      toast.error("That file is too large to be a portfolio backup.");
    } else {
      setConfirming({ kind: "import", json: await file.text(), name: file.name });
    }
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <div className="space-y-5">
      <form noValidate onSubmit={form.handleSubmit(() => run(() => saveSettings(form.getValues())))}>
        <Panel title="Connections">
          <FieldGroup>
            <TextField
              control={form.control}
              name="github_username"
              label="GitHub username"
              placeholder="octocat"
              help="Powers the GitHub section and project import."
            />
            <TextField
              control={form.control}
              name="contact_email"
              label="Contact email"
              type="email"
              placeholder="Leave empty to use your login email"
              help="Contact form messages are sent here. It stays private unless you type one in."
            />
            <SubmitButton pending={pending}>Save settings</SubmitButton>
          </FieldGroup>
        </Panel>
      </form>

      <Panel
        title="Email notifications"
        description="A message from your contact form is always saved in Messages. Email is a bonus, and a failed email is never shown to visitors, so use this button to check it works."
      >
        <p className="text-sm">
          {emailConfigured
            ? "Gmail details are set. Press the button to send yourself a test."
            : "Not set up yet: add GMAIL_USER and GMAIL_APP_PASSWORD in Vercel (Settings → Environment Variables), then Redeploy."}
        </p>
        <Button variant="outline" disabled={pending || !emailConfigured} onClick={() => run(sendTestEmail)}>
          <Mail aria-hidden /> Send a test email
        </Button>
      </Panel>

      <Panel title="Backup" description="Download everything as a file, or restore from one.">
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <a href="/dashboard/export" download>
              <Download aria-hidden /> Export my data as JSON
            </a>
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) pickBackup(file);
            }}
          />
          <Button variant="outline" disabled={pending} onClick={() => fileInput.current?.click()}>
            <Upload aria-hidden /> Import JSON
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Backups hold your text and links. Uploaded images stay in your Supabase storage.
        </p>
      </Panel>

      <Panel title="Start over" description="Replaces your content with the example portfolio. Messages are kept.">
        <Button variant="destructive" disabled={pending} onClick={() => setConfirming({ kind: "reset" })}>
          <RotateCcw aria-hidden /> Reset to dummy data
        </Button>
      </Panel>

      <AlertDialog open={confirming !== null} onOpenChange={(open) => !open && setConfirming(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirming?.kind === "import" ? `Import ${confirming.name}?` : "Reset to dummy data?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Your current profile, skills, projects, experience and education will be replaced.
              Export a backup first if you want to keep them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                const choice = confirming!;
                run(() => (choice.kind === "import" ? importData(choice.json) : resetToDummyData()));
              }}
            >
              Yes, replace
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
