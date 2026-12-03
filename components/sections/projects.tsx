"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { ProjectCard } from "@/components/sections/project-card";
import { ProjectDialog } from "@/components/sections/project-dialog";
import type { Project } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** On large screens with a mouse, the page pins here and the cards slide sideways as you scroll. */
const PINNED_LAYOUT = "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function Projects({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add(PINNED_LAYOUT, () => {
        const row = track.current;
        const stage = pin.current;
        if (!row || !stage) return;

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
        return () => row.removeEventListener("focusin", follow);
      });

      return () => media.revert();
    },
    { scope: pin },
  );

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
              <ProjectCard project={project} onOpen={() => setOpen(project)} />
            </li>
          ))}
        </ul>
      </div>
      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </section>
  );
}
