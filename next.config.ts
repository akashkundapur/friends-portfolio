import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      // Covers self-hosted or custom-domain Supabase projects.
      ...(supabaseUrl?.startsWith("https://")
        ? [{ protocol: "https" as const, hostname: new URL(supabaseUrl).hostname }]
        : []),
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "https", hostname: "image.thum.io" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "cdn.jsdelivr.net" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
