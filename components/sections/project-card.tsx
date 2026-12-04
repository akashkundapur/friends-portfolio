"use client";

import type { PointerEvent } from "react";
import { ProjectArt } from "@/components/sections/project-art";
import { ProjectBadges } from "@/components/sections/project-badges";
import type { Project } from "@/lib/types";

const TILT_DEGREES = 11;

export function ProjectCard({
  project,
  active,
  onOpen,
}: {
  project: Project;
  /** Pushed to on GitHub within the last week. */
  active: boolean;
  onOpen: () => void;
}) {
  // Sets CSS variables that the .tilt and .spotlight styles read. No re-rendering involved.
  const aim = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.style.setProperty("--ry", `${(x - 0.5) * TILT_DEGREES * 2}deg`);
    card.style.setProperty("--rx", `${-(y - 0.5) * TILT_DEGREES * 1.6}deg`);
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  };
  const level = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <article
      onPointerMove={aim}
      onPointerLeave={level}
      className="glass tilt spotlight group relative flex h-full flex-col overflow-hidden rounded-[2rem]"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <span className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
          <ProjectArt project={project} sizes="(min-width: 768px) 34rem, 92vw" />
        </span>
        <span className="absolute top-3 left-3 z-10">
          <ProjectBadges project={project} active={active} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-2xl font-bold">
          {/* The button's ::after covers the card, so the whole card is clickable. */}
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            className="text-left after:absolute after:inset-0 after:rounded-[2rem]"
          >
            {project.title}
          </button>
        </h3>
        <p className="line-clamp-3 text-muted-foreground">{project.description}</p>
        {project.tags.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.tags.slice(0, 5).map((tag) => (
              <li key={tag} className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
