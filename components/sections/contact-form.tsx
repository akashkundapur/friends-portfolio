"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Loader2, Send } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type * as z from "zod";
import { cssVarToHex } from "@/components/3d/css-color";
import { TextField } from "@/components/dashboard/form-fields";
import { FieldGroup } from "@/components/ui/field";
import { sendContactMessage } from "@/lib/actions/contact";
import { contactSchema } from "@/lib/schemas";

type Values = z.input<typeof contactSchema>;

const empty: Values = { name: "", email: "", subject: "", message: "", trap: "" };

/** A burst in the owner's two colours. Loaded only when needed, and skipped for reduced motion. */
async function celebrate() {
  const { default: confetti } = await import("canvas-confetti");
  confetti({
    particleCount: 150,
    spread: 85,
    origin: { y: 0.7 },
    colors: [cssVarToHex("--brand", "#7c5cff"), cssVarToHex("--brand-2", "#38bdf8"), "#ffffff"],
    disableForReducedMotion: true,
  });
}

export function ContactForm() {
  const form = useForm<Values>({ resolver: zodResolver(contactSchema), defaultValues: empty });
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  const submit = form.handleSubmit((values) => {
    startTransition(async () => {
      try {
        const result = await sendContactMessage(values);
        if (result.ok) {
          toast.success(result.message);
          setSent(true);
          form.reset(empty);
          void celebrate();
        } else {
          toast.error(result.message);
        }
      } catch {
        toast.error("Couldn't send your message. Check your connection and try again.");
      }
    });
  });

  return (
    <form noValidate onSubmit={submit} className="glass self-start rounded-[2rem] p-6 sm:p-8">
      <FieldGroup>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField control={form.control} name="name" label="Your name" autoComplete="name" />
          <TextField control={form.control} name="email" label="Your email" type="email" autoComplete="email" />
        </div>
        <TextField control={form.control} name="subject" label="Subject" />
        <TextField control={form.control} name="message" label="Message" multiline />

        {/* A trap for bots: people never see or fill this in, so anything in it means a robot. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Leave this empty
            <input type="text" tabIndex={-1} autoComplete="off" {...form.register("trap")} />
          </label>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground transition-opacity disabled:opacity-60"
        >
          {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Send aria-hidden className="size-4" />}
          {pending ? "Sending…" : "Send message"}
        </button>

        {sent && (
          <p role="status" className="flex items-center gap-2 text-sm font-medium text-accent-ink">
            <CircleCheck aria-hidden className="size-4" /> Message sent. Check your inbox for a confirmation.
          </p>
        )}
      </FieldGroup>
    </form>
  );
}
