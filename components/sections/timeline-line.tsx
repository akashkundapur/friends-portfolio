"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { REDUCED_MOTION, useMedia } from "@/lib/use-media";

/** The line down the left of a timeline. It draws itself as you scroll past. */
export function TimelineLine() {
  const track = useRef<HTMLSpanElement>(null);
  const reduced = useMedia(REDUCED_MOTION);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 70%", "end 55%"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  return (
    <span ref={track} aria-hidden className="absolute top-0 bottom-0 left-0 w-0.5 bg-border">
      <motion.span
        className="absolute inset-0 origin-top bg-gradient-to-b from-brand to-brand-2"
        style={{ scaleY: reduced ? 1 : drawn }}
      />
    </span>
  );
}
