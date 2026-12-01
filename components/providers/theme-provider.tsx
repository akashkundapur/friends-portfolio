"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";
import type { ThemeMode } from "@/lib/types";

// next-themes renders an inline script that must run from the server HTML only. Marking
// it as data in the browser stops React 19 warning about a script it will never run.
const scriptProps = typeof window === "undefined" ? undefined : { type: "application/json" };

/** The owner picks the default; each visitor may switch and their choice is remembered. */
export function ThemeProvider({
  defaultTheme,
  children,
}: {
  defaultTheme: ThemeMode;
  children: ReactNode;
}) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem={false}
      disableTransitionOnChange
      scriptProps={scriptProps}
    >
      {children}
    </NextThemesProvider>
  );
}
