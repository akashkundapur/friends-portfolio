"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { REDUCED_MOTION, useMedia } from "@/lib/use-media";

type Mode = "hidden" | "idle" | "link" | "text";

const INTERACTIVE = "a, button, [role='button'], [role='radio'], label, summary";
const TEXT_FIELDS = "input, textarea, select, [contenteditable='true']";

/** A dot that follows the mouse and a ring that trails it and swells over links. Mouse only. */
export function CustomCursorActive() {
  const hasMouse = useMedia("(pointer: fine)");
  const reduced = useMedia(REDUCED_MOTION);
  const enabled = hasMouse && !reduced;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 380, damping: 30, mass: 0.4 });
  const ringY = useSpring(y, { stiffness: 380, damping: 30, mass: 0.4 });
  const [mode, setMode] = useState<Mode>("hidden");

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("custom-cursor");

    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setMode((current) => (current === "hidden" ? "idle" : current));
    };
    const over = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest(TEXT_FIELDS)) setMode("text");
      else if (target?.closest(INTERACTIVE)) setMode("link");
      else setMode("idle");
    };
    const leave = () => setMode("hidden");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    root.addEventListener("pointerleave", leave);
    return () => {
      root.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const visible = mode !== "hidden" && mode !== "text";

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[120]">
      <motion.span
        className="absolute top-0 left-0 size-2 rounded-full bg-primary"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: visible ? 1 : 0, scale: mode === "link" ? 0 : 1 }}
        transition={{ duration: 0.15 }}
      />
      <motion.span
        data-mode={mode}
        // The tint is plain CSS (Motion can't animate to "transparent"); Motion handles size and fade.
        className="absolute top-0 left-0 size-9 rounded-full border-[1.5px] border-primary transition-colors duration-200 data-[mode=link]:bg-primary/15"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: visible ? 1 : 0, scale: mode === "link" ? 1.7 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      />
    </div>
  );
}
