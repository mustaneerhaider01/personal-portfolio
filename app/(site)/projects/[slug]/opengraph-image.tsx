import { notFound } from "next/navigation";

import { getProjectBySlug, getSiteContent } from "@/lib/content";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { excerpt } from "@/lib/utils";

// Static so the image is prerendered with its page (generateImageMetadata would make it on-demand).
export const alt = "Project case study";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getProjectBySlug(slug);
  if (!result) notFound();
  const { project, content } = result;
  const screenshot = project.image?.asset?.url;
  return renderOgImage({
    eyebrow: "Case study",
    title: project.title,
    subtitle: excerpt(project.summary, 90),
    footer: `${content.profile.name} · ${content.profile.role}`,
    imageUrl: screenshot ? `${screenshot}?w=1120&h=700&fit=crop&crop=top&fm=jpg&q=80` : undefined,
  });
}
