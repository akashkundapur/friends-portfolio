"use client";

import { Download, Mail, Moon, Pencil, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState, type ReactNode } from "react";
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons";
import { scrollToSection } from "@/components/providers/smooth-scroll";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export const OPEN_PALETTE_EVENT = "open-command-palette";

export type PaletteProps = {
  sections: { id: string; label: string }[];
  resumeUrl: string | null;
  email: string;
  github: string | null;
  linkedin: string | null;
  x: string | null;
};

const isWebLink = (url: string | null): url is string => /^https?:\/\//i.test(url ?? "");

/** Press Ctrl+K (⌘K on a Mac) anywhere to jump to a section or do something quickly. */
export function CommandPalette({ sections, resumeUrl, email, github, linkedin, x }: PaletteProps) {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, []);

  /** Close first, then act: scrolling does nothing until the dialog has released the page. */
  const run = (action: () => void) => {
    setOpen(false);
    let tries = 0;
    const attempt = () => {
      const released = !document.body.hasAttribute("data-scroll-locked");
      // Give up waiting after about 2 seconds rather than leave the visitor with nothing happening.
      if (released || ++tries > 50) action();
      else setTimeout(attempt, 40);
    };
    setTimeout(attempt, 60);
  };
  const openLink = (url: string) => run(() => window.open(url, "_blank", "noopener,noreferrer"));

  const item = (label: string, icon: ReactNode, action: () => void, keywords?: string) => (
    <CommandItem key={label} value={`${label} ${keywords ?? ""}`} onSelect={() => run(action)}>
      {icon}
      {label}
    </CommandItem>
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Quick menu"
      description="Jump to a section or run an action"
      className="sm:max-w-lg"
    >
      {/* This version of the dialog doesn't add the Command container itself. */}
      <Command>
        <CommandInput placeholder="Where to? Type to search…" />
        <CommandList>
          <CommandEmpty>Nothing matches that.</CommandEmpty>
          <CommandGroup heading="Jump to">
            {sections.map((section) => (
              <CommandItem
                key={section.id}
                value={`go ${section.label}`}
                onSelect={() => run(() => scrollToSection(section.id))}
              >
                {section.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Do">
            {item(
              resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme",
              resolvedTheme === "dark" ? <Sun /> : <Moon />,
              () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
              "dark light mode",
            )}
            {resumeUrl &&
              item(
                "Download resume",
                <Download />,
                () => window.open(resumeUrl, "_blank", "noopener,noreferrer"),
                "cv pdf",
              )}
            {email &&
              item(
                "Send an email",
                <Mail />,
                () => window.location.assign(`mailto:${email}`),
                "contact mail",
              )}
            {isWebLink(github) && item("Open GitHub", <GitHubIcon />, () => openLink(github), "code")}
            {isWebLink(linkedin) && item("Open LinkedIn", <LinkedInIcon />, () => openLink(linkedin))}
            {isWebLink(x) && item("Open X", <XIcon />, () => openLink(x), "twitter")}
            {item("Edit this portfolio", <Pencil />, () => router.push("/login"), "owner login admin")}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
