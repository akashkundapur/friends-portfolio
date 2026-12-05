"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cssVarToHex } from "@/components/3d/css-color";
import type { SceneQuality } from "@/components/3d/hero-scene";
import { Poster } from "@/components/3d/poster";
import { REDUCED_MOTION } from "@/lib/use-media";

// Loaded only when it's going to be used: phones never download three.js at all.
const HeroScene = dynamic(() => import("@/components/3d/hero-scene"), { ssr: false });

type Plan = {
  eventSource: HTMLElement;
  brand: string;
  brand2: string;
  dark: boolean;
  quality: SceneQuality;
};

/** Names that mean "the processor is pretending to be a graphics card". */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|software|basic render/i;

/**
 * A cheap check that costs nothing at page start: has the scene been switched on or off?
 * Add ?3d=on to the address to force the scene, or ?3d=off to hide it.
 */
function sceneAllowed(allowed: boolean): boolean {
  const override = new URLSearchParams(window.location.search).get("3d");
  // Off in the dashboard (Avatar & Theme) or with NEXT_PUBLIC_HERO_3D=off: a lighter, faster site.
  // ?3d=on still lets the owner preview the scene.
  const switchedOff = !allowed || process.env.NEXT_PUBLIC_HERO_3D === "off";
  return override !== "off" && !(switchedOff && override !== "on");
}

/**
 * Whether this browser can draw the 3D scene smoothly. Without a real graphics card, WebGL
 * runs on the processor and would make the whole page sluggish, so those visitors keep the
 * lightweight glow. This creates a throwaway WebGL context, so it only runs when the scene is
 * about to start, never while the page is loading.
 */
function hasRealGraphicsCard(): boolean {
  const override = new URLSearchParams(window.location.search).get("3d");

  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;

    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext(); // browsers only allow a handful of contexts

    return override === "on" || !SOFTWARE_RENDERER.test(renderer);
  } catch {
    return false;
  }
}

/**
 * The hero's moving background. Computers get the 3D scene; phones, reduced-motion visitors
 * and browsers without a real graphics card keep the CSS poster, which is always drawn first.
 */
export function HeroBackdrop({ scene = true }: { scene?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [visible, setVisible] = useState(true);
  const [created, setCreated] = useState(false);

  useEffect(() => {
    const hero = container.current?.parentElement;
    const wantsScene =
      hero &&
      window.matchMedia("(min-width: 768px)").matches &&
      !window.matchMedia(REDUCED_MOTION).matches &&
      sceneAllowed(scene);

    if (!hero || !wantsScene) return;

    const modest = (navigator.hardwareConcurrency ?? 8) <= 4;
    const start = () =>
      hasRealGraphicsCard() &&
      setPlan({
        eventSource: hero,
        brand: cssVarToHex("--brand", "#7c5cff"),
        brand2: cssVarToHex("--brand-2", "#38bdf8"),
        dark: document.documentElement.classList.contains("dark"),
        quality: modest ? "low" : "high",
      });

    // The scene is decoration, and the 3D engine is the heaviest code on the site. The soft
    // glow is already showing, so the engine is only fetched once the visitor shows up (first
    // move, tap, scroll or key press), or after 5 quiet seconds. That keeps it off the page's
    // start-up path. (Safari has no requestIdleCallback, so it uses a short timer.)
    const hasIdle = typeof window.requestIdleCallback === "function";
    let idle: number | undefined;
    let started = false;
    const triggers = ["pointermove", "pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;
    const stopWaiting = () => {
      triggers.forEach((name) => window.removeEventListener(name, begin));
      window.clearTimeout(fallback);
    };
    function begin() {
      if (started) return;
      started = true;
      stopWaiting();
      idle = hasIdle ? window.requestIdleCallback(start, { timeout: 600 }) : window.setTimeout(start, 200);
    }
    triggers.forEach((name) => window.addEventListener(name, begin, { passive: true }));
    const fallback = window.setTimeout(begin, 5000);

    // Rest the GPU while the hero is out of view.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(hero);
    return () => {
      observer.disconnect();
      started = true;
      stopWaiting();
      if (idle === undefined) return;
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [scene]);

  return (
    <div ref={container} aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <Poster className={`transition-opacity duration-1000 ${created ? "opacity-0" : "opacity-100"}`} />
      {plan && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${created ? "opacity-100" : "opacity-0"}`}>
          <HeroScene
            {...plan}
            active={visible}
            onReady={() => setCreated(true)}
          />
        </div>
      )}
    </div>
  );
}
