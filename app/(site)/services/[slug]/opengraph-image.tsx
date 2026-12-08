import { notFound } from "next/navigation";

import { getServiceBySlug, getSiteContent } from "@/lib/content";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { excerpt } from "@/lib/utils";

// Static so the image is prerendered with its page (generateImageMetadata would make it on-demand).
export const alt = "Service";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const { services } = await getSiteContent();
  return services.map((service) => ({ slug: service.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getServiceBySlug(slug);
  if (!result) notFound();
  const { service, content } = result;
  return renderOgImage({
    eyebrow: "Services",
    title: service.headline,
    subtitle: excerpt(service.summary, 110),
    footer: `${content.profile.name} · ${content.profile.role}`,
  });
}
