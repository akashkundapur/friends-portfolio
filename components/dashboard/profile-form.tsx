"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import type * as z from "zod";
import { ListField, SubmitButton, TextField } from "@/components/dashboard/form-fields";
import { Panel } from "@/components/dashboard/page-header";
import { useAction } from "@/components/dashboard/use-action";
import { FieldGroup } from "@/components/ui/field";
import { saveProfile } from "@/lib/actions/profile";
import { BIO_SOFT_LIMIT } from "@/lib/bio";
import { BIO_MAX, profileSchema } from "@/lib/schemas";
import type { Profile } from "@/lib/types";

type Values = z.input<typeof profileSchema>;

const BIO_EXAMPLE = [
  "I build fast, friendly web apps.",
  "",
  "- Final-year CS student at State University",
  "- Shipped 10 side projects",
  "- Currently learning Rust",
].join("\n");

export function ProfileForm({
  profile,
  afterAbout,
  autoCounts,
}: {
  profile: Profile;
  /** What each About tile shows by itself when its box is left empty. */
  autoCounts: { projects: number; skills: number; achievements: number };
  /** Rendered between "About you" and "Social links" (the resume upload saves on its own). */
  afterAbout?: ReactNode;
}) {
  const { pending, run } = useAction();
  const form = useForm<Values>({
    resolver: zodResolver(profileSchema),
    values: {
      name: profile.name,
      role: profile.role,
      tagline: profile.tagline,
      location: profile.location,
      bio: profile.bio,
      status_text: profile.status_text ?? "",
      about_stats: {
        projects: profile.about_stats?.projects ?? "",
        skills: profile.about_stats?.skills ?? "",
        achievements: profile.about_stats?.achievements ?? "",
        years: profile.about_stats?.years ?? "",
      },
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
      <Panel id="about-you" title="About you">
        <FieldGroup>
          <TextField control={control} name="name" label="Name" placeholder="Priya Sharma" />
          <TextField
            control={control}
            name="status_text"
            label="Status badge"
            placeholder="Open to work"
            help="A small glowing badge above your name, like “Open to work” or “Studying at MIT”. Leave empty to hide it."
          />
          <TextField control={control} name="role" label="Role" placeholder="Full-Stack Developer" help="Shown with a typing effect under your name." />
          <TextField control={control} name="tagline" label="Tagline" placeholder="One sentence about what you love building." />
          <TextField control={control} name="location" label="Location" placeholder="Bengaluru, India" />
          <TextField
            control={control}
            name="bio"
            label="Bio"
            multiline
            rows={9}
            counter={{ soft: BIO_SOFT_LIMIT, hard: BIO_MAX }}
            placeholder={BIO_EXAMPLE}
            help={
              <>
                Write a sentence or two, then start a line with <strong>- </strong> (a dash and a space) for each bullet
                point. Best: an intro under 200 characters and 3 to 6 bullets of under 90 characters each.
              </>
            }
          />
        </FieldGroup>
      </Panel>

      {afterAbout}

      <Panel
        id="about-numbers"
        title="Numbers on your About section"
        description="The big numbers next to your bio. Leave a box empty and it counts automatically from what you have added. Type your own number to replace it (for example your real total of projects), or 0 to hide that tile."
      >
        <FieldGroup>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField control={control} name="about_stats.projects" label="Projects" inputMode="numeric" maxLength={7} placeholder={`Automatic: ${autoCounts.projects}`} />
            <TextField control={control} name="about_stats.skills" label="Skills" inputMode="numeric" maxLength={7} placeholder={`Automatic: ${autoCounts.skills}`} />
            <TextField control={control} name="about_stats.achievements" label="Achievements" inputMode="numeric" maxLength={7} placeholder={`Automatic: ${autoCounts.achievements} (scrolling banner lines)`} />
            <TextField control={control} name="about_stats.years" label="Years of experience" inputMode="numeric" maxLength={7} placeholder="Empty hides it" help="Digits only, for example 4. It shows as 4+." />
          </div>
        </FieldGroup>
      </Panel>

      <Panel
        id="social-links"
        title="Social links"
        description="Paste the link to each profile. Icons appear on your site for the ones you fill in; leave a box empty to hide it."
      >
        <FieldGroup>
          <TextField control={control} name="socials.github" label="GitHub" placeholder="https://github.com/your-username" />
          <TextField control={control} name="socials.linkedin" label="LinkedIn" placeholder="https://linkedin.com/in/your-name" />
          <TextField control={control} name="socials.x" label="X (Twitter)" placeholder="https://x.com/your-handle" />
          <TextField control={control} name="socials.instagram" label="Instagram" placeholder="https://instagram.com/your-handle" />
          <TextField control={control} name="socials.website" label="Website" placeholder="https://your-site.com" />
        </FieldGroup>
      </Panel>

      <Panel
        id="fun-facts"
        title="Fun facts"
        description="Little things about you. Each one becomes a card in the About section that flips over when someone taps it."
      >
        <ListField control={control} name="fun_facts" label="Your fun facts" addLabel="Add a fun fact" placeholder="I can solve a Rubik's cube in a minute" />
      </Panel>

      <Panel
        id="banner"
        title="Scrolling banner"
        description="The coloured strip that slides across your site. Use it for wins, awards or short slogans."
      >
        <ListField control={control} name="achievements" label="Banner text" addLabel="Add banner text" placeholder="Hackathon winner 🏆" help="One item per line. They scroll right to left, one after another." />
      </Panel>

      {/* Stays in view while scrolling this long page, above the phone's bottom bar. */}
      <div className="sticky bottom-24 z-10 flex justify-end md:bottom-4 [&>button]:shadow-xl [&>button]:shadow-black/30">
        <SubmitButton pending={pending}>Save profile</SubmitButton>
      </div>
    </form>
  );
}
