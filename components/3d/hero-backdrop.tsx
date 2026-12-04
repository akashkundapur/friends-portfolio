"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cssVarToHex } from "@/components/3d/css-color";
import type { SceneQuality } from "@/components/3d/hero-scene";
import { Poster } from "@/components/3d/poster";
import { markSceneReady } from "@/lib/scene-state";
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
 * Whether this browser can draw the 3D scene smoothly. Without a real graphics card, WebGL
 * runs on the processor and would make the whole page sluggish, so those visitors keep the
 * lightweight glow. Add ?3d=on to the address to force the scene, or ?3d=off to hide it.
 */
function canDrawScene(): boolean {
  const override = new URLSearchParams(window.location.search).get("3d");
  // NEXT_PUBLIC_HERO_3D=off turns the scene off for everyone (a lighter, faster site).
  if (override === "off" || (process.env.NEXT_PUBLIC_HERO_3D === "off" && override !== "on")) return false;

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
 * and browsers without WebGL keep the CSS poster. Either way the loading screen is told when to finish.
 */
export function HeroBackdrop() {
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
      canDrawScene();

    if (!hero || !wantsScene) {
      markSceneReady();
      return;
    }

    const modest = (navigator.hardwareConcurrency ?? 8) <= 4;
    const start = () =>
      setPlan({
        eventSource: hero,
        brand: cssVarToHex("--brand", "#7c5cff"),
        brand2: cssVarToHex("--brand-2", "#38bdf8"),
        dark: document.documentElement.classList.contains("dark"),
        quality: modest ? "low" : "high",
      });

    // Wait for the browser to be idle (at most 1.2 s), so loading the 3D engine doesn't
    // compete with the page itself starting up. The CSS glow is already showing meanwhile.
    // (Safari has no requestIdleCallback, so it falls back to a short timer.)
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle
      ? window.requestIdleCallback(start, { timeout: 1200 })
      : window.setTimeout(start, 400);

    // Rest the GPU while the hero is out of view.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(hero);
    return () => {
      observer.disconnect();
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  return (
    <div ref={container} aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <Poster className={`transition-opacity duration-1000 ${created ? "opacity-0" : "opacity-100"}`} />
      {plan && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${created ? "opacity-100" : "opacity-0"}`}>
          <HeroScene
            {...plan}
            active={visible}
            onReady={() => {
              setCreated(true);
              markSceneReady();
            }}
          />
        </div>
      )}
    </div>
  );
}
