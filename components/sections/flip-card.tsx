"use client";

import { useState } from "react";

const FACES = ["🎲", "🪐", "🍿", "🧩", "🎧", "🌱", "🛸", "🍉", "🎯", "🦄", "⚡", "🎨"];

/** Hover on a computer, tap on a phone, or press Enter with the keyboard. */
export function FlipCard({ fact, index }: { fact: string; index: number }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setFlipped((value) => !value)}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && setFlipped(true)}
      onBlur={() => setFlipped(false)}
      data-flipped={flipped}
      className="flip-card h-44 rounded-3xl text-left"
    >
      {/* No aria-label: the visible words ("Flip me" + the fact) are the accessible name. */}
      <span className="h-full">
        <span className="glass flex flex-col items-center justify-center gap-2 rounded-3xl">
          <span aria-hidden className="text-5xl">{FACES[index % FACES.length]}</span>
          <span className="text-sm text-muted-foreground">Flip me</span>
        </span>
        <span className="flex items-center justify-center overflow-auto rounded-3xl bg-primary p-5 text-center font-medium text-balance text-primary-foreground">
          {fact}
        </span>
      </span>
    </button>
  );
}
