import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";

import { ProjectVisual, projectMorphName, projectSheetName } from "@/components/projects/ProjectVisual";
import type { Project } from "@/lib/content";
import { cn, excerpt, pad2 } from "@/lib/utils";

export function ProjectCard({
  project,
  index,
  featured = false,
}: {
  project: Project;
  index: number;
  featured?: boolean;
}) {
  return (
    // The whole card grows into the whole case-study page (same name on the project page).
    <ViewTransition name={projectSheetName(project.slug)} share="project-sheet" default="none">
      <article
        data-cursor-label="View"
        data-spotlight
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 transition-colors duration-500 hover:border-line-strong",
          featured && "@4xl:grid @4xl:grid-cols-[1.35fr_1fr]",
        )}
      >
        {/* Grows into the case study's hero on click (the same name is on the project page). */}
        <ViewTransition name={projectMorphName(project.slug)} share="project-morph" default="none">
          <div className={cn("relative aspect-16/10 overflow-hidden bg-ink-3", featured && "@4xl:aspect-auto")}>
            <ProjectVisual
              project={project}
              variant="card"
              className="transition-transform duration-1200 ease-out-expo group-hover:scale-[1.03]"
            />
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink-2/50 via-transparent to-transparent" />
          </div>
        </ViewTransition>

        <div className={cn("flex flex-1 flex-col p-6 @2xl:p-7", featured && "@4xl:justify-center @4xl:p-10")}>
          <p aria-hidden className="mb-3 font-mono text-xs text-ember">
            {pad2(index + 1)}
          </p>
          <h3 className={cn("font-semibold", featured ? "text-2xl @2xl:text-4xl" : "text-xl @2xl:text-2xl")}>
            <Link
              href={`/projects/${project.slug}`}
              transitionTypes={["project-open"]}
              className="after:absolute after:inset-0"
            >
              {project.title}
            </Link>
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-mist @2xl:text-base">
            {excerpt(project.summary, featured ? 260 : 150)}
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-paper transition-colors group-hover:text-ember @4xl:mt-auto @4xl:pt-6">
            Case study{" "}
            <ArrowUpRight
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </span>
        </div>
      </article>
    </ViewTransition>
  );
}
