import { Reveal } from "@/components/sections/reveal";
import type { Skill } from "@/lib/types";
import type { CSSProperties } from "react";

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function Ring({ level, icon }: { level: number; icon: string }) {
  return (
    <span className="relative grid aspect-square w-full place-items-center">
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="8" className="stroke-muted" />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          // The CSS draws this ring from empty to --offset when the tile scrolls into view.
          style={{ "--circ": CIRCUMFERENCE, "--offset": CIRCUMFERENCE * (1 - level / 100) } as CSSProperties}
          className="ring-arc stroke-brand"
        />
      </svg>
      <span aria-hidden className="text-[2.2em] leading-none">
        {icon || "✨"}
      </span>
    </span>
  );
}

/**
 * Tile widths that leave no holes, whatever the number of skills.
 * Desktop has 4 columns (the first tile is 2×2); phones have 2.
 */
function spans(index: number, total: number): string {
  if (index === 0) return total === 1 ? "col-span-2 md:col-span-4" : "col-span-2 md:row-span-2";

  const others = total - 1;
  const last = index === total - 1;
  const phone = last && others % 2 === 1 ? "col-span-2" : "";

  let desktop = "md:col-span-1";
  if (others === 1) desktop = "md:col-span-2 md:row-span-2";
  else if (others === 2) desktop = "md:col-span-2";
  else if (others === 3 && last) desktop = "md:col-span-2";
  else if (others > 4) {
    // Tiles after the first two rows come in rows of four; widen the final ones.
    const spare = (others - 4) % 4;
    if (spare === 1 && last) desktop = "md:col-span-4";
    if (spare === 2 && index >= total - 2) desktop = "md:col-span-2";
    if (spare === 3 && last) desktop = "md:col-span-2";
  }
  return `${phone} ${desktop}`;
}

/** The first skill gets the big tile; the rest fill in around it. */
export function SkillsBento({ skills }: { skills: Skill[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {skills.map((skill, index) => {
        const featured = index === 0;
        return (
          <Reveal
            key={skill.id}
            as="li"
            delay={Math.min(index, 8) * 70}
            className={`${spans(index, skills.length)} ${
              featured
                ? "flex flex-col items-center justify-center gap-5 rounded-[2.5rem] bg-brand-soft p-8 text-center"
                : "glass flex flex-col items-center justify-center gap-3 rounded-3xl p-5 text-center"
            }`}
          >
            <span className={featured ? "w-44 text-3xl" : "w-20 text-sm"}>
              <Ring level={skill.level} icon={skill.icon} />
            </span>
            <span>
              <span className={`block font-heading font-bold ${featured ? "text-3xl" : ""}`}>
                {skill.name}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">{skill.level}%</span>
            </span>
          </Reveal>
        );
      })}
    </ul>
  );
}
