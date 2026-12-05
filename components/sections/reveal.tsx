"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { REDUCED_MOTION } from "@/lib/use-media";

/**
 * Eases a block in as it scrolls into view. Blocks already on screen, and everything
 * when motion is reduced or scripts are off, are simply shown, so nothing is ever hidden for good.
 *
 * It uses an IntersectionObserver for the "already on screen?" check instead of measuring each
 * block, which would force the browser to lay the page out again and again while it loads.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  /** Milliseconds to wait, to stagger neighbours. */
  delay?: number;
  className?: string;
  /** The element to render, e.g. "li" inside a list. */
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia(REDUCED_MOTION).matches) return;

    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          // On screen when the page loaded: leave it alone. Otherwise hide it until it scrolls in.
          if (entry.isIntersecting) return observer.disconnect();
          element.dataset.reveal = "pending";
          return;
        }
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "done";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className} style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}
