"use client";

import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { REDUCED_MOTION } from "@/lib/use-media";

const full = new Intl.NumberFormat("en");
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** 1,337 stays as is; 25,460 becomes 25.5K so it always fits its card. */
export function formatCount(value: number, abbreviate: boolean): string {
  return abbreviate && value >= 10_000 ? compact.format(value) : full.format(value);
}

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
    if (element.getBoundingClientRect().top < window.innerHeight) return; // already visible

    let controls: ReturnType<typeof animate> | undefined;
    // Starting from zero is safe here: the element is below the fold, so nobody sees the swap.
    setShown(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        controls = animate(0, value, {
          duration: 1.6,
          ease: [0.2, 0.7, 0.2, 1],
          onUpdate: (latest) => setShown(Math.round(latest)),
        });
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      controls?.stop();
    };
  }, [value]);

  return (
    <span ref={ref} className={className} title={full.format(value)}>
      {formatCount(shown, abbreviate)}
    </span>
  );
}
