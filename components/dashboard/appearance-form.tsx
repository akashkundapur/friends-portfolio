"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LayoutGrid, Moon, Orbit, Sun } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import type { ComponentType } from "react";
import type * as z from "zod";
import { AvatarPicker } from "@/components/dashboard/avatar-picker";
import { ColorPicker } from "@/components/dashboard/color-picker";
import { SubmitButton } from "@/components/dashboard/form-fields";
import { Panel } from "@/components/dashboard/page-header";
import { PortfolioPreview } from "@/components/dashboard/portfolio-preview";
import { useAction } from "@/components/dashboard/use-action";
import { FieldError } from "@/components/ui/field";
import { saveAppearance } from "@/lib/actions/profile";
import { appearanceSchema } from "@/lib/schemas";
import type { Profile } from "@/lib/types";

type Values = z.input<typeof appearanceSchema>;

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon: ComponentType<{ className?: string }> }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-3">
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className="flex items-center justify-center gap-2 rounded-2xl border p-3 text-sm font-medium transition hover:bg-muted aria-checked:border-primary aria-checked:bg-primary/10 aria-checked:ring-2 aria-checked:ring-primary"
        >
          <Icon className="size-4" /> {text}
        </button>
      ))}
    </div>
  );
}

export function AppearanceForm({ profile }: { profile: Profile }) {
  const { pending, run } = useAction();
  const saved: Values = {
    avatar_style: profile.avatar_style,
    avatar_seed: profile.avatar_seed,
    accent_color: profile.accent_color,
    theme: profile.theme,
    skills_style: profile.skills_style,
  };
  const form = useForm<Values>({
    resolver: zodResolver(appearanceSchema),
    values: saved,
    resetOptions: { keepDirtyValues: true },
  });
  const live = { ...saved, ...useWatch({ control: form.control }) } as Values;
  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    form.setValue(key, value as never, { shouldDirty: true });

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
      <aside aria-label="Live preview" className="xl:order-2">
        <div className="xl:sticky xl:top-6">
          <PortfolioPreview profile={{ ...profile, ...live }} />
        </div>
      </aside>

      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit(() => run(() => saveAppearance(form.getValues())))}
      >
        <Panel title="Avatar">
          <AvatarPicker
            style={live.avatar_style}
            seed={live.avatar_seed}
            photoUrl={profile.photo_url}
            onStyle={(style) => set("avatar_style", style)}
            onSeed={(seed) => set("avatar_seed", seed)}
          />
        </Panel>

        <Panel title="Accent colour" description="Tints buttons, glows and the 3D scene.">
          <ColorPicker value={live.accent_color} onChange={(hex) => set("accent_color", hex)} />
          <FieldError errors={[form.formState.errors.accent_color]} />
        </Panel>

        <Panel title="Theme" description="What first-time visitors see. They can still switch.">
          <Choice
            label="Theme"
            value={live.theme}
            onChange={(theme) => set("theme", theme)}
            options={[
              { value: "dark", label: "Dark", icon: Moon },
              { value: "light", label: "Light", icon: Sun },
            ]}
          />
        </Panel>

        <Panel title="Skills style">
          <Choice
            label="Skills style"
            value={live.skills_style}
            onChange={(style) => set("skills_style", style)}
            options={[
              { value: "bento", label: "Cards with rings", icon: LayoutGrid },
              { value: "sphere", label: "3D tag sphere", icon: Orbit },
            ]}
          />
        </Panel>

        <SubmitButton pending={pending}>Save look</SubmitButton>
      </form>
    </div>
  );
}
