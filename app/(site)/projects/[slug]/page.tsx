import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";

import { AskButton } from "@/components/chat/AskButton";
import { ProjectBack } from "@/components/projects/ProjectTransitions";
import { ProjectVisual, projectMorphName, projectSheetName } from "@/components/projects/ProjectVisual";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { splitWords } from "@/components/ui/SplitWords";
import { getProjectBySlug, getSiteContent } from "@/lib/content";
import { projectJsonLd } from "@/lib/seo";
import { excerpt, pad2, paragraphs } from "@/lib/utils";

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

  return (
    // The card from the Work section grows into this whole page (see ProjectCard).
    <ViewTransition name={projectSheetName(project.slug)} share="project-sheet" default="none">
      <article className="pt-(--header-h)">
        <JsonLd data={projectJsonLd(content, project)} />
        <ProjectBack slug={project.slug} />

        <header className="container-page pt-10 pb-12 @4xl:pt-16 @4xl:pb-16">
          <Reveal y={12}>
            <Breadcrumbs
              variant="compact"
              reveal={false}
              items={[
                { label: "Home", href: "/" },
                { label: "Work", href: "/#work", back: true },
                { label: project.title },
              ]}
            />
          </Reveal>
          <div className="grid gap-8 @5xl:grid-cols-[minmax(0,1fr)_auto] @5xl:items-end">
            <div>
              <p data-reveal className="eyebrow mb-5">
                <span className="text-ember">{pad2(index + 1)}</span> / Case study
              </p>
              <h1 data-reveal="words" className="heading-display">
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

        {/* The card's visual from the Work section grows into this hero (see ProjectCard). */}
        <div className="container-page">
          <ViewTransition name={projectMorphName(project.slug)} share="project-morph" default="none">
            <div className="relative aspect-4/3 overflow-hidden rounded-4xl border border-line bg-ink-3 @2xl:aspect-video @4xl:aspect-auto @4xl:h-[min(70svh,38rem)]">
              <ProjectVisual project={project} variant="hero" />
            </div>
          </ViewTransition>
        </div>

        <div className="container-page grid gap-12 py-16 @4xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] @4xl:gap-20 @4xl:py-24">
          <div>
            <h2 data-reveal className="eyebrow mb-6">
              Overview
            </h2>
            {paragraphs(project.summary).map((paragraph, i) => (
              <p
                key={i}
                data-reveal
                style={{ "--d": `${0.08 + i * 0.08}s` }}
                className="mb-5 text-lg leading-relaxed text-paper/85 @2xl:text-xl"
              >
                {paragraph}
              </p>
            ))}
          </div>
          <Reveal delay={0.1}>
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
              {project.linkToBuild && host && (
                <div className="p-6">
                  <dt className="eyebrow mb-2">{isRepo ? "Source" : "Live"}</dt>
                  <dd>
                    <a
                      href={project.linkToBuild}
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
                  <AskButton
                    question={`Tell me more about the ${project.title} project. What was challenging, and what did it involve?`}
                    className="text-left text-sm text-paper/85 underline decoration-ember/50 underline-offset-4 transition-colors hover:text-ember"
                  >
                    Ask the AI assistant about {project.title}
                  </AskButton>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <nav aria-label="More projects" className="border-t border-divider">
          <div className="container-page flex flex-col gap-6 py-12 @2xl:flex-row @2xl:items-center @2xl:justify-between">
            <Link
              href="/#work"
              scroll={false}
              transitionTypes={["project-close"]}
              data-project-back=""
              className="btn-ghost self-start"
            >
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
    </ViewTransition>
  );
}
