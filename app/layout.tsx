import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SetupScreen } from "@/components/setup-screen";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getPublicProfile } from "@/lib/data/portfolio";
import { getMissingEnv, getMissingOptionalEnv, getSiteUrl } from "@/lib/env";
import { describe, displayName } from "@/lib/seo";
import { accentToCssVars } from "@/lib/theme/accent";
import "./globals.css";

const body = Figtree({ variable: "--font-body", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicProfile();
  const name = displayName(profile);
  const title = profile?.role ? `${name} | ${profile.role}` : name;
  const description = describe(profile);

  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: `%s | ${name}` },
    description,
    applicationName: name,
    authors: [{ name }],
    alternates: { canonical: "/" },
    openGraph: { type: "website", siteName: name, title, description, url: "/" },
    twitter: { card: "summary_large_image", title, description },
    // Only emitted when the owner has pasted a Search Console code.
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const profile = await getPublicProfile();
  // Tints the browser's address bar on phones with the owner's colour.
  return { width: "device-width", initialScale: 1, themeColor: profile?.accent_color };
}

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
        <ThemeProvider defaultTheme={theme} phoneTheme={profile?.theme_mobile ?? "light"}>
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
