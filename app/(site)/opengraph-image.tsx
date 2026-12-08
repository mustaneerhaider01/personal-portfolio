import { getSiteContent } from "@/lib/content";
import { AVAILABILITY } from "@/lib/copy";
import { OG_SIZE, renderOgImage } from "@/lib/og";

/** Generated so the alt text can use the name from Sanity. */
export async function generateImageMetadata() {
  const { profile } = await getSiteContent();
  return [{ id: "card", alt: `Portfolio of ${profile.name}`, size: OG_SIZE, contentType: "image/png" }];
}

export default async function Image() {
  const { profile, services } = await getSiteContent();
  return renderOgImage({
    eyebrow: profile.role,
    title: profile.name,
    subtitle: services.map((service) => service.title).join(" · "),
    footer: profile.availableForWork === false ? "Portfolio" : AVAILABILITY.available,
  });
}
