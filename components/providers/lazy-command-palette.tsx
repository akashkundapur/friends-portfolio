"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { OPEN_PALETTE_EVENT, type PaletteProps } from "@/lib/palette";

// The menu (search box, dialog, list) is only downloaded the first time someone asks for it.
const CommandPalette = dynamic(
  () => import("@/components/providers/command-palette").then((module) => module.CommandPalette),
  { ssr: false },
);

/** Listens for Ctrl/⌘+K and the header button, and loads the real menu on the first request. */
export function LazyCommandPalette(props: PaletteProps) {
  const [wanted, setWanted] = useState(false);

  // Fetch the menu quietly a little after the page has settled, so by the time anyone presses
  // the shortcut it is ready and their first keystrokes aren't lost while it downloads.
  useEffect(() => {
    const preload = setTimeout(() => {
      void import("@/components/providers/command-palette");
    }, 2500);
    return () => clearTimeout(preload);
  }, []);

  useEffect(() => {
    if (wanted) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setWanted(true);
      }
    };
    const onOpen = () => setWanted(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, [wanted]);

  return wanted ? <CommandPalette {...props} startOpen /> : null;
}
