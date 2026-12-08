import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Project } from "@/lib/content";

import { ProjectCard } from "./ProjectCard";

export function Work({ projects }: { projects: Project[] }) {
  const [featured, ...rest] = projects;
  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-divider">
      <div className="container-page section-y">
        <SectionHeading
          id="work-title"
          index="03"
          eyebrow="Selected work"
          title={
            <>
              Things I&apos;ve <span className="font-serif font-normal text-ember italic">shipped</span>
            </>
          }
          intro="Products, platforms and experiments, from AI-powered internal tools to consumer apps."
        />
        {featured && (
          <Reveal className="mb-4">
            <ProjectCard project={featured} index={0} featured />
          </Reveal>
        )}
        <ul className="grid gap-4 @2xl:grid-cols-2 @6xl:grid-cols-3">
          {rest.map((project, index) => (
            <Reveal as="li" key={project._id} delay={(index % 3) * 0.08} className="h-full">
              <ProjectCard project={project} index={index + 1} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
