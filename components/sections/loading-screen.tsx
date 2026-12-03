"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sceneReady } from "@/lib/scene-state";
import { REDUCED_MOTION } from "@/lib/use-media";

const MIN_MS = 900; // long enough to read as a deliberate moment, short enough to never annoy
const GIVE_UP_MS = 4500;

/**
 * A counter that runs to 100% while the hero (and its 3D scene, on computers) gets ready,
 * then wipes upward. It is part of the page's HTML, so there's no flash before it appears.
 */
export function LoadingScreen({ name }: { name: string }) {
  const ready = useSyncExternalStore(sceneReady.subscribe, sceneReady.get, () => false);
  const readyRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGone(true);
      return;
    }

    let frame = 0;
    let shown = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      // Creeps toward 88% on its own, then jumps to the end once the hero is ready.
      const target = readyRef.current && elapsed > MIN_MS ? 100 : Math.min(88, elapsed / 18);
      shown += (target - shown) * 0.14;

      if ((target === 100 && shown > 99.4) || elapsed > GIVE_UP_MS) {
        setProgress(100);
        setDone(true);
        return;
      }
      setProgress(Math.round(shown));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setGone(true), 1000);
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
          <div className="h-full origin-left rounded-full bg-primary transition-transform duration-150" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>
    </div>
  );
}
