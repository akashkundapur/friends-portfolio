"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { REDUCED_MOTION, useMedia } from "@/lib/use-media";

/** Pulls its content a little toward the mouse. Mouse only; touch and reduced motion get a plain wrapper. */
export function MagneticActive({
  children,
  strength = 0.3,
  className = "",
}: {
  children: ReactNode;
  /** How far it follows the pointer, as a fraction of the distance from its centre. */
  strength?: number;
  className?: string;
}) {
  const hasMouse = useMedia("(pointer: fine)");
  const reduced = useMedia(REDUCED_MOTION);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 16, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 220, damping: 16, mass: 0.35 });

  if (!hasMouse || reduced) return <div className={className}>{children}</div>;

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (box.left + box.width / 2)) * strength);
    y.set((event.clientY - (box.top + box.height / 2)) * strength);
  };

  return (
    <motion.div
      className={className}
      style={{ x: springX, y: springY }}
      onPointerMove={follow}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
