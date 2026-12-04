"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectCard } from "@/components/sections/project-card";
import { ProjectDialog } from "@/components/sections/project-dialog";
import type { Project } from "@/lib/types";

/** On large screens with a mouse, the page pins here and the cards slide sideways as you scroll. */
const PINNED_LAYOUT = "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function Projects({ projects, activeIds = [] }: { projects: Project[]; /** Ids of projects pushed to on GitHub this week. */ activeIds?: string[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  // GSAP is loaded only when the pinned layout applies, so phones never download it.
  useEffect(() => {
    const media = window.matchMedia(PINNED_LAYOUT);
    let alive = true;
    let undo: (() => void) | undefined;

    const apply = async () => {
      undo?.();
      undo = undefined;
      if (!media.matches) return;

      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      const row = track.current;
      const stage = pin.current;
      if (!alive || !media.matches || !row || !stage) return;
      gsap.registerPlugin(ScrollTrigger);

      const distance = () => Math.max(0, row.scrollWidth - window.innerWidth);
      if (distance() < 40) return; // everything already fits: no need to pin

      const slide = gsap.to(row, { x: () => -distance(), ease: "none" });
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.6,
        animation: slide,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      });

      // Tabbing to a card that is off to the side brings it into view.
      const follow = (event: FocusEvent) => {
        const card = (event.target as HTMLElement).closest("li");
        if (!card) return;
        const progress = Math.min(1, Math.max(0, (card.offsetLeft - 120) / distance()));
        trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
      };
      row.addEventListener("focusin", follow);

      undo = () => {
        row.removeEventListener("focusin", follow);
        trigger.kill(true);
        slide.kill();
        gsap.set(row, { clearProps: "transform" });
      };
    };

    void apply();
    media.addEventListener("change", apply);
    return () => {
      alive = false;
      media.removeEventListener("change", apply);
      undo?.();
    };
  }, []);

  return (
    <section id="projects" aria-labelledby="projects-title">
      <div ref={pin} className="lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:overflow-x-clip lg:py-10">
        <div className="mx-auto w-full max-w-6xl px-5 pt-20 pb-10 sm:px-8 md:pt-28 lg:pt-0 lg:pb-10">
          <h2 id="projects-title" className="text-4xl font-extrabold tracking-tight sm:text-6xl">
            Projects
          </h2>
        </div>
        <ul
          ref={track}
          className="mx-auto grid max-w-6xl gap-5 px-5 pb-20 sm:px-8 md:grid-cols-2 lg:mx-0 lg:flex lg:w-max lg:max-w-none lg:gap-8 lg:px-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pb-0"
        >
          {projects.map((project) => (
            <li key={project.id} className="min-w-0 lg:w-[30rem] lg:shrink-0">
              <ProjectCard
                project={project}
                active={activeIds.includes(project.id)}
                onOpen={() => setOpen(project)}
              />
            </li>
          ))}
        </ul>
      </div>
      <ProjectDialog project={open} active={open ? activeIds.includes(open.id) : false} onClose={() => setOpen(null)} />
    </section>
  );
}
