"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import confetti from "canvas-confetti";
import { ArrowLeft, ArrowRight, PartyPopper } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type * as z from "zod";
import { AvatarPicker } from "@/components/dashboard/avatar-picker";
import { ColorPicker } from "@/components/dashboard/color-picker";
import { TextField } from "@/components/dashboard/form-fields";
import { PortfolioPreview } from "@/components/dashboard/portfolio-preview";
import { useAction } from "@/components/dashboard/use-action";
import { GitHubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { completeOnboarding, skipOnboarding } from "@/lib/actions/profile";
import { onboardingSchema } from "@/lib/schemas";
import type { Profile } from "@/lib/types";

type Values = z.input<typeof onboardingSchema>;

const STEPS: { title: string; hint: string; fields: (keyof Values)[] }[] = [
  { title: "Hi! Who are you?", hint: "This is the first thing visitors read.", fields: ["name", "role", "tagline"] },
  { title: "Pick your face", hint: "A fun avatar or your own photo.", fields: ["avatar_style", "avatar_seed"] },
  { title: "Choose your colour", hint: "It themes the whole site.", fields: ["accent_color"] },
  { title: "Bring your projects?", hint: "Import them from GitHub, or add them later.", fields: [] },
];

export function OnboardingWizard({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const { pending, run } = useAction();
  const starter = profile.name === "Your Name";
  const initial: Values = {
    name: starter ? "" : profile.name,
    role: starter ? "" : profile.role,
    tagline: starter ? "" : profile.tagline,
    avatar_style: profile.avatar_style,
    avatar_seed: profile.avatar_seed,
    accent_color: profile.accent_color,
  };
  const form = useForm<Values>({ resolver: zodResolver(onboardingSchema), defaultValues: initial });
  const live = { ...initial, ...useWatch({ control: form.control }) } as Values;
  const { title, hint, fields } = STEPS[step];
  const last = step === STEPS.length - 1;

  const next = async () => {
    if (await form.trigger(fields)) setStep(step + 1);
  };

  const finish = (importGithub: boolean) =>
    run(
      () => completeOnboarding(form.getValues()),
      () => {
        confetti({ particleCount: 160, spread: 90, origin: { y: 0.65 } });
        if (importGithub) router.push("/dashboard/github");
      },
    );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </p>
        <Progress value={((step + 1) / STEPS.length) * 100} aria-label="Setup progress" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <form
          noValidate
          className="space-y-5 rounded-3xl border bg-card p-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (!last) next();
          }}
        >
          <header className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{hint}</p>
          </header>

          {step === 0 && (
            <FieldGroup>
              <TextField control={form.control} name="name" label="Your name" placeholder="Priya Sharma" />
              <TextField control={form.control} name="role" label="What do you do?" placeholder="Full-Stack Developer" />
              <TextField control={form.control} name="tagline" label="Tagline (optional)" placeholder="I build things that make people smile." />
            </FieldGroup>
          )}

          {step === 1 && (
            <AvatarPicker
              style={live.avatar_style}
              seed={live.avatar_seed}
              photoUrl={profile.photo_url}
              onStyle={(style) => form.setValue("avatar_style", style)}
              onSeed={(seed) => form.setValue("avatar_seed", seed)}
            />
          )}

          {step === 2 && (
            <>
              <ColorPicker value={live.accent_color} onChange={(hex) => form.setValue("accent_color", hex)} />
              <FieldError errors={[form.formState.errors.accent_color]} />
            </>
          )}

          {last && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Button type="button" size="lg" className="h-14 pointer-coarse:h-14" disabled={pending} onClick={() => finish(true)}>
                <GitHubIcon aria-hidden /> Import from GitHub
              </Button>
              <Button type="button" size="lg" variant="outline" className="h-14 pointer-coarse:h-14" disabled={pending} onClick={() => finish(false)}>
                <PartyPopper aria-hidden /> Finish
              </Button>
            </div>
          )}

          <div className="flex justify-between gap-3 pt-2">
            {step > 0 ? (
              <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>
                <ArrowLeft aria-hidden /> Back
              </Button>
            ) : (
              <Button type="button" variant="ghost" disabled={pending} onClick={() => run(() => skipOnboarding())}>
                Skip setup
              </Button>
            )}
            {!last && (
              <Button type="submit" size="lg">
                Next <ArrowRight aria-hidden />
              </Button>
            )}
          </div>
        </form>

        <aside>
          <PortfolioPreview profile={{ ...profile, ...live }} />
        </aside>
      </div>
    </div>
  );
}
