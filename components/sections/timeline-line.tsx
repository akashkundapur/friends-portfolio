"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION } from "@/lib/use-media";

/**
 * The line down the left of a timeline. It draws itself as you scroll past: empty when the
 * timeline's top reaches 70% of the way down the screen, complete when its bottom reaches 55%.
 * (Plain scroll maths and one CSS transform, so it needs no animation library.)
 */
export function TimelineLine() {
  const track = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const trackEl = track.current;
    const fillEl = fill.current;
    if (!trackEl || !fillEl || window.matchMedia(REDUCED_MOTION).matches) return; // stays fully drawn

    let frame = 0;
    const update = () => {
      frame = 0;
      const box = trackEl.getBoundingClientRect();
      const screen = window.innerHeight;
      const progress = (screen * 0.7 - box.top) / (screen * 0.15 + box.height);
      fillEl.style.transform = `scaleY(${Math.min(1, Math.max(0, progress))})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <span ref={track} aria-hidden className="absolute top-0 bottom-0 left-0 w-0.5 bg-border">
      <span
        ref={fill}
        className="absolute inset-0 origin-top bg-gradient-to-b from-brand to-brand-2 transition-transform duration-200 ease-out"
      />
    </span>
  );
}
