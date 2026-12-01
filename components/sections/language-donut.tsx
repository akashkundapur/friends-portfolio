import type { LanguageShare } from "@/lib/github/summary";

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** Five steps between the owner's two theme colours. */
const COLORS = [
  "var(--brand)",
  "color-mix(in oklch, var(--brand), var(--brand-2) 50%)",
  "var(--brand-2)",
  "color-mix(in oklch, var(--brand-2), var(--foreground) 35%)",
  "color-mix(in oklch, var(--brand), var(--foreground) 45%)",
];

/** The languages used most across the owner's repositories, as a ring that draws itself. */
export function LanguageDonut({ languages }: { languages: LanguageShare[] }) {
  const total = languages.reduce((sum, language) => sum + language.count, 0);
  // Where each arc starts: the combined length of the arcs before it.
  const arcs = languages.map((language, index) => ({
    ...language,
    length: (language.count / total) * CIRCUMFERENCE,
    start: languages
      .slice(0, index)
      .reduce((sum, earlier) => sum + (earlier.count / total) * CIRCUMFERENCE, 0),
  }));

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <svg viewBox="0 0 100 100" className="size-44 shrink-0 -rotate-90" role="img" aria-label="Top languages by number of repositories">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="14" className="stroke-muted" />
        {arcs.map((arc, index) => (
          <circle
            key={arc.name}
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth="14"
            strokeDasharray={`${Math.max(arc.length - 1.5, 0.5)} ${CIRCUMFERENCE}`}
            strokeDashoffset={-arc.start}
            className="donut-segment"
            style={{
              stroke: COLORS[index % COLORS.length],
              ["--circ" as string]: CIRCUMFERENCE,
              animationDelay: `${index * 120}ms`,
            }}
          />
        ))}
      </svg>
      <ul className="w-full space-y-2.5">
        {languages.map((language, index) => (
          <li key={language.name} className="flex items-center gap-3">
            <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
            <span className="flex-1 font-medium">{language.name}</span>
            <span className="text-muted-foreground tabular-nums">{language.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
