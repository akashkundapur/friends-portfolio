import type { MetadataRoute } from "next";
import { getPublicProfile } from "@/lib/data/portfolio";
import { getSiteUrl } from "@/lib/env";

export const revalidate = 3600;

/** The portfolio is a single page, so the sitemap lists just that. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const profile = await getPublicProfile();

  return [
    {
      url: getSiteUrl(),
      lastModified: profile?.updated_at ? new Date(profile.updated_at) : undefined,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
