import type { MetadataRoute } from "next";

import { getSiteContent } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { profile, projects, services } = await getSiteContent();
  const latest = [profile._updatedAt, ...projects.map((project) => project._updatedAt)].sort().at(-1);
  return [
    { url: SITE_URL, lastModified: latest, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/contact`, lastModified: latest, changeFrequency: "yearly", priority: 0.8 },
    ...services.map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: latest,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...projects.map((project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      lastModified: project._updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
