"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import type { NavLink } from "@/components/sections/site-header";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/** The section links for phones, where the header has no room for them. */
export function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="grid size-11 place-items-center rounded-full transition-colors hover:bg-muted md:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="top" className="gap-2 rounded-b-[2rem] px-4 pt-4 pb-6">
        <SheetTitle className="px-3 pt-2 text-lg font-bold">Jump to</SheetTitle>
        <SheetDescription className="sr-only">Go to a section of this page</SheetDescription>
        <nav aria-label="Sections">
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={() => setOpen(false)}
                  className={`flex h-14 items-center rounded-2xl px-4 font-heading text-2xl font-bold ${
                    link.id === "contact"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted active:bg-muted"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
