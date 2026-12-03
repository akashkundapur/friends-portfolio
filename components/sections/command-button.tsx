"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { OPEN_PALETTE_EVENT } from "@/components/providers/command-palette";

/** The header's way in to the quick menu, for people who don't know the keyboard shortcut. */
export function CommandButton() {
  // The right key name is only known in the browser, so it is filled in after loading.
  const [shortcut, setShortcut] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShortcut(/Mac|iPhone|iPad/i.test(navigator.userAgent) ? "⌘K" : "Ctrl K");
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
      className="hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:flex"
    >
      <Search aria-hidden className="size-3.5" />
      <span>Search</span>
      {shortcut && <kbd className="rounded-md border px-1.5 text-xs">{shortcut}</kbd>}
    </button>
  );
}
