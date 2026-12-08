import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AskAboutProject } from "@/components/chat/AskAboutProject";
import { Reveal } from "@/components/ui/Reveal";
import { SanityImage } from "@/components/ui/SanityImage";
import { splitWords } from "@/components/ui/SplitWords";
import { JsonLd } from "@/components/ui/JsonLd";
import { getProjectBySlug, getSiteContent } from "@/lib/content";
import { projectJsonLd } from "@/lib/seo";
import { excerpt } from "@/lib/utils";

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const result = await getProjectBySlug(slug);
  if (!result) return { title: "Project not found", robots: { index: false } };
  const { project, content } = result;
  const description = excerpt(project.summary, 160);
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    keywords: project.technologies.map((skill) => skill.title),
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: `${project.title} · ${content.profile.name}`,
      description,
      siteName: content.profile.name,
      authors: [content.profile.name],
      modifiedTime: project._updatedAt,
    },
    twitter: { card: "summary_large_image", title: project.title, description },
  };
}

export default async function ProjectPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const result = await getProjectBySlug(slug);
  if (!result) notFound();
  const { project, content } = result;

  const index = content.projects.findIndex((item) => item.slug === project.slug);
  const next = content.projects[(index + 1) % content.projects.length];
  const host = project.linkToBuild ? new URL(project.linkToBuild).hostname.replace(/^www\./, "") : null;
  const isRepo = host === "github.com";
  const paragraphs = project.summary
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <article className="pt-[var(--header-h)]">
      <JsonLd data={projectJsonLd(content, project)} />

      <header className="container-page pt-10 pb-12 @4xl:pt-16 @4xl:pb-16">
        <Reveal y={12}>
          <nav aria-label="Breadcrumb" className="mb-10">
            <ol className="flex items-center gap-2 font-mono text-xs text-dim">
              <li>
                <Link href="/" className="hover:text-paper">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/#work" className="hover:text-paper">
                  Work
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="truncate text-mist">
                {project.title}
              </li>
            </ol>
          </nav>
        </Reveal>
        <div className="grid gap-8 @5xl:grid-cols-[minmax(0,1fr)_auto] @5xl:items-end">
          <div>
            <p data-reveal className="eyebrow mb-5">
              <span className="text-ember">{String(index + 1).padStart(2, "0")}</span> / Case study
            </p>
            <h1
              data-reveal="words"
              className="text-[clamp(2.5rem,1.1rem_+_3.6cqi,4.25rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance"
            >
              {splitWords(project.title)}
            </h1>
          </div>
          {project.linkToBuild && (
            <Reveal delay={0.1}>
              <a href={project.linkToBuild} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {isRepo ? "View repository" : "Visit live site"} <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </Reveal>
          )}
        </div>
      </header>

      {project.image?.asset && (
        <Reveal className="container-page">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] border border-line bg-ink-3 @4xl:aspect-[21/10]">
            <SanityImage
              src={project.image}
              alt={project.image.alt ?? `Screenshot of ${project.title}`}
              fill
              priority
              sizes="(min-width: 1280px) 1184px, 100vw"
              className="object-cover object-top"
              placeholder={project.image.asset.metadata?.lqip ? "blur" : "empty"}
            />
          </div>
        </Reveal>
      )}

      <div className="container-page grid gap-12 py-16 @4xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] @4xl:gap-20 @4xl:py-24">
        <div>
          <h2 data-reveal className="eyebrow mb-6">
            Overview
          </h2>
          {paragraphs.map((paragraph, i) => (
            <p
              key={i}
              data-reveal
              style={{ "--d": `${0.08 + i * 0.08}s` } as React.CSSProperties}
              className="mb-5 text-lg leading-relaxed text-paper/85 @2xl:text-xl"
            >
              {paragraph}
            </p>
          ))}
        </div>
        <Reveal delay={0.1} as="section">
          <dl className="card divide-y divide-line">
            {project.technologies.length > 0 && (
              <div className="p-6">
                <dt className="eyebrow mb-4">Built with</dt>
                <dd>
                  <ul className="flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <li key={tech._id} className="chip text-paper/85">
                        {tech.title}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            {host && (
              <div className="p-6">
                <dt className="eyebrow mb-2">{isRepo ? "Source" : "Live"}</dt>
                <dd>
                  <a
                    href={project.linkToBuild ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline break-all text-ember"
                  >
                    {host}
                  </a>
                </dd>
              </div>
            )}
            <div className="p-6">
              <dt className="eyebrow mb-3 flex items-center gap-2">
                <Sparkles className="size-3.5 text-ember" aria-hidden /> Curious?
              </dt>
              <dd>
                <AskAboutProject title={project.title} />
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>

      <nav aria-label="More projects" className="border-t border-divider">
        <div className="container-page flex flex-col gap-6 py-12 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <Link href="/#work" className="btn-ghost self-start">
            <ArrowLeft className="size-4" aria-hidden /> All work
          </Link>
          {next && next.slug !== project.slug && (
            <Link href={`/projects/${next.slug}`} className="group text-right">
              <span className="eyebrow block">Next project</span>
              <span className="mt-1 inline-flex items-center gap-3 font-display text-2xl font-semibold transition-colors group-hover:text-ember @2xl:text-4xl">
                {next.title}
                <ArrowRight className="size-6 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
