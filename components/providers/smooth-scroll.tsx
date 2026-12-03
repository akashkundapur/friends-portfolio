"use client";

import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { REDUCED_MOTION } from "@/lib/use-media";

/** Space the floating header takes up, so a section's title isn't hidden behind it. */
const HEADER_OFFSET = -96;

let lenis: Lenis | null = null;

/** Scrolls to a section by id, smoothly, with or without the smooth-scroll engine. */
export function scrollToSection(id: string) {
  const element = document.getElementById(id);
  if (!element) return;

  if (lenis) lenis.scrollTo(element, { offset: HEADER_OFFSET });
  else element.scrollIntoView({ behavior: window.matchMedia(REDUCED_MOTION).matches ? "auto" : "smooth" });
}

/**
 * Lenis gives wheel scrolling a gentle glide. It shares one clock with GSAP so the pinned
 * projects section stays perfectly in step, and it steps aside while a dialog is open.
 */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia(REDUCED_MOTION).matches) return;

    const engine = new Lenis({ autoRaf: false, anchors: { offset: HEADER_OFFSET } });
    lenis = engine;
    engine.on("scroll", ScrollTrigger.update);

    const tick = (seconds: number) => engine.raf(seconds * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Dialogs lock the page's scrolling; the engine must not scroll it behind them.
    const syncWithDialogs = () => (document.body.hasAttribute("data-scroll-locked") ? engine.stop() : engine.start());
    const observer = new MutationObserver(syncWithDialogs);
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      engine.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
