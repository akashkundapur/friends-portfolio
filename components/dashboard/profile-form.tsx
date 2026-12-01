"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type * as z from "zod";
import { ListField, SubmitButton, TextField } from "@/components/dashboard/form-fields";
import { Panel } from "@/components/dashboard/page-header";
import { useAction } from "@/components/dashboard/use-action";
import { FieldGroup } from "@/components/ui/field";
import { saveProfile } from "@/lib/actions/profile";
import { profileSchema } from "@/lib/schemas";
import type { Profile } from "@/lib/types";

type Values = z.input<typeof profileSchema>;

export function ProfileForm({ profile }: { profile: Profile }) {
  const { pending, run } = useAction();
  const form = useForm<Values>({
    resolver: zodResolver(profileSchema),
    values: {
      name: profile.name,
      role: profile.role,
      tagline: profile.tagline,
      location: profile.location,
      bio: profile.bio,
      fun_facts: profile.fun_facts,
      achievements: profile.achievements,
      socials: {
        github: profile.socials.github ?? "",
        linkedin: profile.socials.linkedin ?? "",
        instagram: profile.socials.instagram ?? "",
        x: profile.socials.x ?? "",
        website: profile.socials.website ?? "",
      },
    },
    resetOptions: { keepDirtyValues: true },
  });
  const { control } = form;

  return (
    <form
      noValidate
      className="space-y-5"
      // Send what was typed; the server runs the same schema and tidies it.
      onSubmit={form.handleSubmit(() => run(() => saveProfile(form.getValues())))}
    >
      <Panel title="About you">
        <FieldGroup>
          <TextField control={control} name="name" label="Name" placeholder="Priya Sharma" />
          <TextField control={control} name="role" label="Role" placeholder="Full-Stack Developer" help="Shown with a typing effect under your name." />
          <TextField control={control} name="tagline" label="Tagline" placeholder="One sentence about what you love building." />
          <TextField control={control} name="location" label="Location" placeholder="Bengaluru, India" />
          <TextField control={control} name="bio" label="Bio" multiline help="A short paragraph or two about your story." />
        </FieldGroup>
      </Panel>

      <Panel title="Fun facts & achievements">
        <FieldGroup>
          <ListField control={control} name="fun_facts" label="Fun facts" addLabel="Add a fun fact" placeholder="I can solve a Rubik's cube in a minute" help="Shown as flip cards." />
          <ListField control={control} name="achievements" label="Achievements" addLabel="Add an achievement" placeholder="Hackathon winner 🏆" help="Shown in a scrolling banner." />
        </FieldGroup>
      </Panel>

      <Panel title="Social links" description="Leave any of these empty to hide it.">
        <FieldGroup>
          <TextField control={control} name="socials.github" label="GitHub" placeholder="https://github.com/you" />
          <TextField control={control} name="socials.linkedin" label="LinkedIn" placeholder="https://linkedin.com/in/you" />
          <TextField control={control} name="socials.x" label="X (Twitter)" placeholder="https://x.com/you" />
          <TextField control={control} name="socials.instagram" label="Instagram" placeholder="https://instagram.com/you" />
          <TextField control={control} name="socials.website" label="Website" placeholder="https://your-site.com" />
        </FieldGroup>
      </Panel>

      <SubmitButton pending={pending}>Save profile</SubmitButton>
    </form>
  );
}
