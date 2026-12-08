import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { SanityImage } from "@/components/ui/SanityImage";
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
    <article
      data-cursor-label="View"
      data-spotlight
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 transition-colors duration-500 hover:border-line-strong",
        featured && "@4xl:grid @4xl:grid-cols-[1.35fr_1fr]",
      )}
    >
      <div className={cn("relative aspect-16/10 overflow-hidden bg-ink-3", featured && "@4xl:aspect-auto")}>
        {project.image?.asset ? (
          <SanityImage
            src={project.image}
            alt={project.image.alt ?? `Screenshot of ${project.title}`}
            fill
            sizes={
              featured ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
            className="object-cover object-top transition-transform duration-1200 ease-out-expo group-hover:scale-[1.04]"
            placeholder={project.image.asset.metadata?.lqip ? "blur" : "empty"}
          />
        ) : (
          <div className="grid-lines absolute inset-0" />
        )}
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink-2/70 via-transparent to-transparent" />
        <span className="absolute top-4 left-4 rounded-full border border-white/10 bg-ink/70 px-2.5 py-1 font-mono text-[0.65rem] text-paper/80 backdrop-blur">
          {pad2(index + 1)}
        </span>
      </div>

      <div className={cn("flex flex-1 flex-col p-6 @2xl:p-7", featured && "@4xl:justify-center @4xl:p-10")}>
        <h3 className={cn("font-semibold", featured ? "text-2xl @2xl:text-4xl" : "text-xl @2xl:text-2xl")}>
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0">
            {project.title}
          </Link>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-mist @2xl:text-base">
          {excerpt(project.summary, featured ? 260 : 150)}
        </p>
        {project.technologies.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.technologies.slice(0, featured ? 8 : 4).map((tech) => (
              <li key={tech._id} className="chip">
                {tech.title}
              </li>
            ))}
          </ul>
        )}
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-paper transition-colors group-hover:text-ember @4xl:mt-auto @4xl:pt-6">
          Case study{" "}
          <ArrowUpRight
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </span>
      </div>
    </article>
  );
}
