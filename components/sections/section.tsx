import type { ReactNode } from "react";
import { Reveal } from "@/components/sections/reveal";

export function Section({
  id,
  title,
  aside,
  children,
  className = "",
}: {
  id: string;
  title: string;
  /** Optional content beside the heading, e.g. a link. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 md:py-28 ${className}`}
    >
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
        <h2 id={`${id}-title`} className="text-4xl font-extrabold tracking-tight sm:text-6xl">
          {title}
        </h2>
        {aside}
      </Reveal>
      {children}
    </section>
  );
}
