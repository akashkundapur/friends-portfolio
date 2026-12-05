"use client";

import { useEffect, useRef, useState } from "react";
import { REDUCED_MOTION } from "@/lib/use-media";

const full = new Intl.NumberFormat("en");
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** 1,337 stays as is; 25,460 becomes 25.5K so it always fits its card. */
export function formatCount(value: number, abbreviate: boolean): string {
  return abbreviate && value >= 10_000 ? compact.format(value) : full.format(value);
}

const DURATION_MS = 1600;

/** A number that counts up once when it scrolls into view. Without scripts it shows the final value. */
export function CountUp({
  value,
  abbreviate = false,
  className = "",
}: {
  value: number;
  abbreviate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia(REDUCED_MOTION).matches) return;

    let frame = 0;
    let first = true;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION_MS);
        setShown(Math.round(value * (1 - Math.pow(1 - t, 3)))); // ease out
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          // Already on screen when the page loaded: keep the real number, don't replay it.
          if (entry.isIntersecting) return observer.disconnect();
          // Below the fold: nobody can see the swap, so start from zero.
          setShown(0);
          return;
        }
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={className} title={full.format(value)}>
      {formatCount(shown, abbreviate)}
    </span>
  );
}
