import type { MetadataRoute } from "next";

import { getSiteContent } from "@/lib/content";
import { siteDescription } from "@/lib/seo";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const content = await getSiteContent();
  return {
    name: `${content.profile.name}, ${content.profile.role}`,
    short_name: content.profile.name.split(" ")[0] ?? content.profile.name,
    description: siteDescription(content),
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
