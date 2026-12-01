"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/sections/project-card";
import { ProjectDialog } from "@/components/sections/project-dialog";
import { Section } from "@/components/sections/section";
import type { Project } from "@/lib/types";

export function Projects({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);

  return (
    <Section id="projects" title="Projects">
      <ul className="grid gap-5 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.id} className="min-w-0">
            <ProjectCard project={project} onOpen={() => setOpen(project)} />
          </li>
        ))}
      </ul>
      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </Section>
  );
}
