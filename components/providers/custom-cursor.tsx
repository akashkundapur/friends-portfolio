"use client";

import { useEffect, useState, type ComponentType } from "react";
import { REDUCED_MOTION, useMedia } from "@/lib/use-media";

/** Loads the cursor (and the animation code it needs) only for visitors with a mouse. */
export function CustomCursor() {
  const hasMouse = useMedia("(pointer: fine)");
  const reduced = useMedia(REDUCED_MOTION);
  const wanted = hasMouse && !reduced;
  const [Active, setActive] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (!wanted || Active) return;
    let cancelled = false;
    void import("@/components/providers/custom-cursor-active").then((module) => {
      if (!cancelled) setActive(() => module.CustomCursorActive);
    });
    return () => {
      cancelled = true;
    };
  }, [wanted, Active]);

  return wanted && Active ? <Active /> : null;
}
