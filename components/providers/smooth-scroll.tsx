"use client";

import type Lenis from "lenis";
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
 *
 * Phones and tablets already scroll smoothly by themselves, so the engine (and GSAP) is only
 * downloaded for visitors with a mouse who haven't asked for reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let stopped = false;
    let teardown: (() => void) | undefined;

    void Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: LenisEngine }, { default: gsap }, { ScrollTrigger }]) => {
        if (stopped) return;
        gsap.registerPlugin(ScrollTrigger);

        const engine = new LenisEngine({ autoRaf: false, anchors: { offset: HEADER_OFFSET } });
        lenis = engine;
        engine.on("scroll", ScrollTrigger.update);

        const tick = (seconds: number) => engine.raf(seconds * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        // Dialogs lock the page's scrolling; the engine must not scroll it behind them.
        const syncWithDialogs = () =>
          document.body.hasAttribute("data-scroll-locked") ? engine.stop() : engine.start();
        const observer = new MutationObserver(syncWithDialogs);
        observer.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

        teardown = () => {
          observer.disconnect();
          gsap.ticker.remove(tick);
          engine.destroy();
          lenis = null;
        };
      },
    );

    return () => {
      stopped = true;
      teardown?.();
    };
  }, []);

  return null;
}
