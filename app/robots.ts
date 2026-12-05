import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";

/** Search engines may read the public page, but not the editor, the login, or the plumbing. */
export default function robots(): MetadataRoute.Robots {
  const site = getSiteUrl();

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/login", "/auth", "/api"] },
    sitemap: `${site}/sitemap.xml`,
    host: site,
  };
}
