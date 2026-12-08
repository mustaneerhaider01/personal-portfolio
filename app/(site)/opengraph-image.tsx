import { getSiteContent } from "@/lib/content";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Portfolio of Mustaneer Haider";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const { profile, services } = await getSiteContent();
  return renderOgImage({
    eyebrow: profile.role,
    title: profile.name,
    subtitle: services.map((service) => service.title).join(" · "),
    footer: profile.availableForWork === false ? "Portfolio" : "Available for new projects",
  });
}
