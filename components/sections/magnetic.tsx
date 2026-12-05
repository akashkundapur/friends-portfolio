"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { REDUCED_MOTION, useMedia } from "@/lib/use-media";

type Props = { children: ReactNode; strength?: number; className?: string };

/**
 * Pulls its content a little toward the mouse. It is a plain wrapper for touch screens and
 * reduced motion, and the animation code is only downloaded when a mouse is present.
 */
export function Magnetic({ children, strength = 0.3, className = "" }: Props) {
  const hasMouse = useMedia("(pointer: fine)");
  const reduced = useMedia(REDUCED_MOTION);
  const wantsEffect = hasMouse && !reduced;
  const [Active, setActive] = useState<ComponentType<Props> | null>(null);

  useEffect(() => {
    if (!wantsEffect || Active) return;
    let cancelled = false;
    void import("@/components/sections/magnetic-active").then((module) => {
      if (!cancelled) setActive(() => module.MagneticActive);
    });
    return () => {
      cancelled = true;
    };
  }, [wantsEffect, Active]);

  if (!wantsEffect || !Active) return <div className={className}>{children}</div>;
  return (
    <Active strength={strength} className={className}>
      {children}
    </Active>
  );
}
