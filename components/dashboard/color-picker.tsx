"use client";

import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";

const PRESETS = [
  { hex: "#7c5cff", name: "Violet" },
  { hex: "#2f80ff", name: "Blue" },
  { hex: "#00b3a4", name: "Teal" },
  { hex: "#22c55e", name: "Green" },
  { hex: "#f5b301", name: "Amber" },
  { hex: "#ff6b35", name: "Orange" },
  { hex: "#ff3d71", name: "Raspberry" },
  { hex: "#d946ef", name: "Magenta" },
];

export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const valid = /^#[0-9a-f]{6}$/i.test(value);

  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="Accent colour presets" className="flex flex-wrap gap-2">
        {PRESETS.map(({ hex, name }) => (
          <button
            key={hex}
            type="button"
            role="radio"
            aria-checked={value.toLowerCase() === hex}
            aria-label={name}
            onClick={() => onChange(hex)}
            style={{ background: hex }}
            className="grid size-10 place-items-center pointer-coarse:size-11 rounded-full ring-offset-2 ring-offset-card transition hover:scale-110 aria-checked:ring-2 aria-checked:ring-foreground"
          >
            {value.toLowerCase() === hex && <Check aria-hidden className="size-5 text-white drop-shadow" />}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <input
          type="color"
          aria-label="Custom colour"
          value={valid ? value : "#7c5cff"}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-12 cursor-pointer rounded-lg border bg-transparent"
        />
        <Input
          aria-label="Colour code"
          value={value}
          onChange={(event) => onChange(event.target.value.trim())}
          maxLength={7}
          className="w-28 font-mono"
        />
      </div>
    </div>
  );
}
