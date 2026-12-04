"use client";

import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { ProjectArt } from "@/components/sections/project-art";
import { ProjectBadges } from "@/components/sections/project-badges";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Project } from "@/lib/types";

const isWebLink = (url: string | null): url is string => /^https?:\/\//i.test(url ?? "");

export function ProjectDialog({
  project,
  active,
  onClose,
}: {
  project: Project | null;
  active: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog open={project !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[90svh] gap-0 overflow-y-auto overscroll-contain rounded-[2rem] p-0 sm:max-w-2xl"
        data-lenis-prevent
      >
        {project && (
          <>
            <div className="relative aspect-[16/10]">
              <ProjectArt project={project} sizes="(min-width: 640px) 42rem, 100vw" />
            </div>
            <div className="space-y-4 p-6 sm:p-8">
              <ProjectBadges project={project} active={active} />
              <DialogTitle className="font-heading text-3xl font-extrabold">{project.title}</DialogTitle>
              <DialogDescription className="text-base leading-relaxed whitespace-pre-line text-foreground">
                {project.description || "No description yet."}
              </DialogDescription>
              {project.tags.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li key={tag} className="rounded-full bg-brand-soft px-3 py-1 text-sm font-medium">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap gap-3 pt-2">
                {isWebLink(project.live_url) && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground"
                  >
                    Visit site <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
                {isWebLink(project.repo_url) && (
                  <a
                    href={project.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass inline-flex h-11 items-center gap-2 rounded-full px-6 font-semibold"
                  >
                    <GitHubIcon aria-hidden /> View code
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
