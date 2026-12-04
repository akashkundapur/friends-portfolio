"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LayoutGrid, Moon, Orbit, Sparkles, Sun, Box } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { saveAppearance } from "@/lib/actions/profile";
import { appearanceSchema } from "@/lib/schemas";
import { HIDEABLE_SECTIONS, type SectionId } from "@/lib/sections";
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
    // The ?? fallbacks cover a database that hasn't been updated with setup.sql yet.
    avatar_bg: profile.avatar_bg ?? "",
    avatar_shape: profile.avatar_shape ?? "squircle",
    accent_color: profile.accent_color,
    theme: profile.theme,
    skills_style: profile.skills_style,
    hidden_sections: (profile.hidden_sections ?? []) as SectionId[],
    hero_3d: profile.hero_3d ?? true,
    theme_mobile: profile.theme_mobile ?? "light",
  };
  const form = useForm<Values>({
    resolver: zodResolver(appearanceSchema),
    values: saved,
    resetOptions: { keepDirtyValues: true },
  });
  const live = { ...saved, ...useWatch({ control: form.control }) } as Values;
  const hidden = live.hidden_sections ?? [];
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
            accent={live.accent_color}
            background={live.avatar_bg}
            shape={live.avatar_shape}
            onStyle={(style) => set("avatar_style", style)}
            onSeed={(seed) => set("avatar_seed", seed)}
            onBackground={(background) => set("avatar_bg", background)}
            onShape={(shape) => set("avatar_shape", shape)}
          />
        </Panel>

        <Panel title="Accent colour" description="Tints buttons, glows and the 3D scene.">
          <ColorPicker value={live.accent_color} onChange={(hex) => set("accent_color", hex)} />
          <FieldError errors={[form.formState.errors.accent_color]} />
        </Panel>

        <Panel title="Theme" description="What first-time visitors see. They can still switch, and their choice is remembered.">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium" id="theme-computer-label">On computers</p>
              <Choice
                label="Theme on computers"
                value={live.theme}
                onChange={(theme) => set("theme", theme)}
                options={[
                  { value: "dark", label: "Dark", icon: Moon },
                  { value: "light", label: "Light", icon: Sun },
                ]}
              />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium" id="theme-phone-label">On phones</p>
              <Choice
                label="Theme on phones"
                value={live.theme_mobile ?? "light"}
                onChange={(theme) => set("theme_mobile", theme)}
                options={[
                  { value: "dark", label: "Dark", icon: Moon },
                  { value: "light", label: "Light", icon: Sun },
                ]}
              />
            </div>
          </div>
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

        <Panel
          title="Hero background"
          description="Computers with a graphics card can show a 3D glass scene. The soft glow loads faster and is gentler on older machines. Phones always get the glow."
        >
          <Choice
            label="Hero background"
            value={live.hero_3d === false ? "glow" : "scene"}
            onChange={(choice) => set("hero_3d", choice === "scene")}
            options={[
              { value: "scene", label: "3D scene", icon: Box },
              { value: "glow", label: "Soft glow (faster)", icon: Sparkles },
            ]}
          />
        </Panel>

        <Panel
          title="Sections on your site"
          description="Switch off anything you don't want visitors to see. Nothing is deleted; switch it back on any time. Sections with no content are hidden automatically."
        >
          <ul className="divide-y">
            {HIDEABLE_SECTIONS.map((section) => {
              const shown = !hidden.includes(section.id);
              return (
                <li key={section.id} className="flex items-center justify-between gap-4 py-3">
                  <label htmlFor={`section-${section.id}`} className="min-w-0 flex-1 cursor-pointer">
                    <span className="block font-medium">{section.label}</span>
                    <span className="block text-sm text-muted-foreground">{section.hint}</span>
                  </label>
                  <Switch
                    id={`section-${section.id}`}
                    checked={shown}
                    onCheckedChange={(on) =>
                      set("hidden_sections", on ? hidden.filter((id) => id !== section.id) : [...hidden, section.id])
                    }
                  />
                </li>
              );
            })}
          </ul>
        </Panel>

        <SubmitButton pending={pending}>Save look</SubmitButton>
      </form>
    </div>
  );
}
