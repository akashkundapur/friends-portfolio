"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type * as z from "zod";
import { TextField } from "@/components/dashboard/form-fields";
import { FieldGroup } from "@/components/ui/field";
import { contactSchema } from "@/lib/schemas";

type Values = z.input<typeof contactSchema>;

const empty: Values = { name: "", email: "", subject: "", message: "", website: "" };

export function ContactForm() {
  const form = useForm<Values>({ resolver: zodResolver(contactSchema), defaultValues: empty });

  return (
    <form
      noValidate
      className="glass self-start rounded-[2rem] p-6 sm:p-8"
      onSubmit={form.handleSubmit(() => toast.info("Sending is not connected yet."))}
    >
      <FieldGroup>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField control={form.control} name="name" label="Your name" />
          <TextField control={form.control} name="email" label="Your email" type="email" />
        </div>
        <TextField control={form.control} name="subject" label="Subject" />
        <TextField control={form.control} name="message" label="Message" multiline />
        <button
          type="submit"
          className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground"
        >
          <Send aria-hidden className="size-4" /> Send message
        </button>
      </FieldGroup>
    </form>
  );
}
