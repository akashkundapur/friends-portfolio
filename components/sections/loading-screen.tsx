"use client";

import { useEffect, useState } from "react";
import { REDUCED_MOTION } from "@/lib/use-media";

/** How long the counter takes to reach 100%. Short on purpose: it is a flourish, not a gate. */
const COUNT_MS = 600;

/**
 * A counter that runs to 100%, then wipes upward. It is part of the page's HTML, so there is
 * no flash before it appears, and it never waits for the 3D scene or any network request.
 * (If scripts are slow to start, a CSS rule in globals.css lifts it anyway after about 2 seconds.)
 */
export function LoadingScreen({ name }: { name: string }) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGone(true);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      setProgress(Math.round((1 - (1 - t) ** 3) * 100)); // eases out
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDone(true);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(timer);
  }, [done]);

  if (gone) return null;

  return (
    <div
      role="status"
      aria-label="Loading"
      data-done={done}
      className="loader fixed inset-0 z-[100] grid place-items-center bg-background"
    >
      <div className="w-full max-w-md px-8">
        <p className="truncate text-center text-sm text-muted-foreground">{name}</p>
        <p aria-hidden className="text-center font-heading text-[clamp(5.5rem,24vw,11rem)] leading-none font-extrabold tracking-tighter tabular-nums">
          {progress}
          <span className="text-[0.4em] text-accent-ink">%</span>
        </p>
        <div aria-hidden className="mt-4 h-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>
    </div>
  );
}
