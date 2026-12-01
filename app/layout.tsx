import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SetupScreen } from "@/components/setup-screen";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getPublicProfile } from "@/lib/data/portfolio";
import { getMissingEnv, getMissingOptionalEnv } from "@/lib/env";
import { accentToCssVars } from "@/lib/theme/accent";
import "./globals.css";

const body = Figtree({ variable: "--font-body", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Portfolio",
  description: "A personal portfolio.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const missing = getMissingEnv();
  const profile = await getPublicProfile();
  const theme = profile?.theme ?? "dark";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${body.variable} ${display.variable} ${theme} antialiased`}
      // The owner's colour, applied before first paint so there is no flash.
      style={profile ? accentToCssVars(profile.accent_color) : undefined}
    >
      <body className="min-h-dvh">
        <ThemeProvider defaultTheme={theme}>
          {missing.length > 0 ? (
            <SetupScreen missing={missing} optional={getMissingOptionalEnv()} />
          ) : (
            <TooltipProvider>
              {children}
              <Toaster position="top-center" richColors />
            </TooltipProvider>
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
