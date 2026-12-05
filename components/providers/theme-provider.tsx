"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";
import type { ThemeMode } from "@/lib/types";

// next-themes renders an inline script that must run from the server HTML only. Marking
// it as data in the browser stops React 19 warning about a script it will never run.
const scriptProps = typeof window === "undefined" ? undefined : { type: "application/json" };

/** Matches the site's "md" breakpoint: below this width it is treated as a phone. */
const PHONE = "(max-width: 767px)";

/**
 * Runs right after next-themes' own script, before the first paint. The page is built once for
 * everyone with the computer theme, so a first-time visitor on a phone is switched here. Anyone
 * who has used the theme button has a saved choice, which always wins.
 */
function phoneThemeScript(requested: ThemeMode): string {
  // Only ever one of two fixed words goes into the script, whatever the database held.
  const phoneTheme: ThemeMode = requested === "dark" ? "dark" : "light";
  return `(function(){var saved=null;try{saved=localStorage.getItem('theme')}catch(e){}
if(saved||!matchMedia(${JSON.stringify(PHONE)}).matches)return;
var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(${JSON.stringify(phoneTheme)});root.style.colorScheme=${JSON.stringify(phoneTheme)}})()`;
}

/**
 * The owner picks one default for computers and one for phones; each visitor may switch and
 * their choice is remembered.
 */
export function ThemeProvider({
  defaultTheme,
  phoneTheme,
  children,
}: {
  defaultTheme: ThemeMode;
  phoneTheme: ThemeMode;
  children: ReactNode;
}) {
  // Only the browser knows the screen size, so this is the phone default on a phone.
  const initial = typeof window !== "undefined" && window.matchMedia(PHONE).matches ? phoneTheme : defaultTheme;

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={initial}
      enableSystem={false}
      disableTransitionOnChange
      scriptProps={scriptProps}
    >
      <script
        suppressHydrationWarning
        {...scriptProps}
        dangerouslySetInnerHTML={{ __html: phoneThemeScript(phoneTheme) }}
      />
      {children}
    </NextThemesProvider>
  );
}
