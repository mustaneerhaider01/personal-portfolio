import { Reveal } from "@/components/ui/Reveal";
import { SanityImage } from "@/components/ui/SanityImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { splitWords } from "@/components/ui/SplitWords";
import type { Experience as ExperienceItem, SiteContent } from "@/lib/content";
import { groupSkills } from "@/lib/content";
import { formatDuration, formatMonthYear } from "@/lib/utils";

export function Experience({ content }: { content: SiteContent }) {
  const groups = groupSkills(content.skills);
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative border-t border-divider bg-ink-2/40">
      <div className="container-page section-y">
        <SectionHeading
          id="experience-title"
          index="04"
          eyebrow="Experience"
          title={
            <>
              Where I&apos;ve <span className="font-serif font-normal text-ember italic">done the work</span>
            </>
          }
        />

        <ol className="relative">
          {content.experiences.map((experience, index) => (
            <Reveal as="li" key={experience._id} delay={0.04 * index}>
              <ExperienceRow experience={experience} />
            </Reveal>
          ))}
        </ol>

        {groups.length > 0 && (
          <div className="mt-24 @4xl:mt-32" aria-labelledby="stack-title">
            <Reveal>
              <h3 id="stack-title" className="eyebrow mb-8 flex items-center gap-3">
                <span aria-hidden className="h-px w-8 bg-line-strong" /> The stack
              </h3>
            </Reveal>
            <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line @2xl:grid-cols-2 @5xl:grid-cols-3">
              {groups.map((group) => (
                <div key={group.category} data-spotlight className="relative bg-ink p-6 @2xl:p-7">
                  <p className="font-display text-lg font-semibold">{group.label}</p>
                  <ul className="mt-5 space-y-3.5">
                    {group.skills.map((skill) => (
                      <li key={skill._id} className="flex items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white/[0.04] p-1.5">
                          {skill.image?.asset?.url ? (
                            <SanityImage
                              src={skill.image}
                              alt=""
                              width={20}
                              height={20}
                              unoptimized={skill.image.asset.url.endsWith(".svg")}
                              className="size-5 object-contain"
                            />
                          ) : (
                            <span className="font-mono text-[0.6rem] text-mist">{skill.title.slice(0, 2)}</span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="truncate">{skill.title}</span>
                            <span className="font-mono text-[0.65rem] text-dim tabular-nums">{skill.progress}</span>
                          </span>
                          <span
                            className="mt-1.5 block h-0.5 overflow-hidden rounded-full bg-white/[0.07]"
                            role="meter"
                            aria-label={`${skill.title} proficiency`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={skill.progress}
                          >
                            <span
                              className="block h-full rounded-full bg-gradient-to-r from-ember-deep to-ember"
                              style={{ width: `${skill.progress}%` }}
                            />
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ExperienceRow({ experience }: { experience: ExperienceItem }) {
  const start = formatMonthYear(experience.dateStarted);
  const end = experience.isCurrentlyWorkingHere ? "Present" : formatMonthYear(experience.dateEnded);
  return (
    <article className="group grid gap-5 border-t border-line py-10 @4xl:grid-cols-[14rem_minmax(0,1fr)] @4xl:gap-12">
      <div className="flex items-start gap-4 @4xl:flex-col">
        <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-white">
          {experience.companyImage?.asset ? (
            <SanityImage
              src={experience.companyImage}
              alt={experience.companyImage.alt ?? `${experience.company} logo`}
              width={48}
              height={48}
              className="size-full object-contain"
            />
          ) : (
            <span className="font-mono text-xs text-ink">{experience.company.slice(0, 2)}</span>
          )}
        </span>
        <div>
          <p className="font-mono text-xs text-mist">
            {start} — {end}
          </p>
          {experience.dateStarted && (
            <p className="mt-1 font-mono text-[0.65rem] text-dim">
              {formatDuration(experience.dateStarted, experience.isCurrentlyWorkingHere ? null : experience.dateEnded)}
            </p>
          )}
          {experience.isCurrentlyWorkingHere && (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-moss/10 px-2 py-0.5 text-[0.65rem] text-moss">
              <span className="size-1.5 rounded-full bg-moss" aria-hidden /> Current
            </span>
          )}
        </div>
      </div>
      <div>
        <h3 data-reveal="words" className="text-2xl font-semibold @2xl:text-3xl">
          {splitWords(
            <>
              {experience.jobTitle} <span className="font-serif font-normal text-mist italic">at</span>{" "}
              <span className="text-ember">{experience.company}</span>
            </>,
          )}
        </h3>
        {experience.points && experience.points.length > 0 && (
          <ul className="mt-5 grid gap-2.5 text-[0.95rem] leading-relaxed text-mist @5xl:grid-cols-2 @5xl:gap-x-10">
            {experience.points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-ember/70" />
                {point.trim()}
              </li>
            ))}
          </ul>
        )}
        {experience.technologies.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
            {experience.technologies.map((tech) => (
              <li key={tech._id} className="chip">
                {tech.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
