"use client";

import { ProjectArt } from "@/components/sections/project-art";
import { ProjectBadges } from "@/components/sections/project-badges";
import type { Project } from "@/lib/types";

export function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article className="glass group relative flex h-full flex-col overflow-hidden rounded-[2rem]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <span className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
          <ProjectArt project={project} sizes="(min-width: 768px) 34rem, 92vw" />
        </span>
        <span className="absolute top-3 left-3">
          <ProjectBadges project={project} />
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
