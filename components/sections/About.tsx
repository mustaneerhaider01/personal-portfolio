import { CornerBrackets } from "@/components/ui/CornerBrackets";
import { Reveal } from "@/components/ui/Reveal";
import { SanityImage } from "@/components/ui/SanityImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { SiteContent } from "@/lib/content";
import { currentExperience } from "@/lib/content";

const PRINCIPLES = [
  ["Ship", "From idea to production, not just prototypes."],
  ["Own", "Frontend, backend, data and deployment."],
  ["Automate", "AI agents and RAG where they actually help."],
] as const;

export function About({ content }: { content: SiteContent }) {
  const { profile } = content;
  const current = currentExperience(content);
  const photo = profile.profilePic?.asset ? profile.profilePic : profile.heroImage?.asset ? profile.heroImage : null;
  const paragraphs = (profile.backgroundInformation ?? "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  // A single long block reads better split after its first two sentences.
  const blocks = paragraphs.length === 1 && paragraphs[0] ? splitLead(paragraphs[0]) : paragraphs;

  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-divider">
      <div className="container-page section-y">
        <SectionHeading
          id="about-title"
          index="01"
          eyebrow="About"
          title={
            <>
              Engineer by training, <span className="font-serif font-normal text-ember italic">product builder</span> by
              habit.
            </>
          }
        />

        <div className="grid gap-10 @4xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] @4xl:gap-16">
          {photo && (
            <Reveal className="relative mx-auto w-full max-w-sm @4xl:mx-0 @4xl:max-w-none">
              <figure className="group relative">
                <CornerBrackets />
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line-strong bg-ink-3">
                  <SanityImage
                    src={photo}
                    alt={photo.alt ?? `Portrait of ${profile.name}`}
                    fill
                    sizes="(min-width: 1024px) 36vw, (min-width: 640px) 24rem, 90vw"
                    className="object-cover transition-[scale] duration-1000 ease-out-expo group-hover:scale-[1.03]"
                    placeholder={photo.asset?.metadata?.lqip ? "blur" : "empty"}
                  />
                  <figcaption className="@container absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/95 via-ink/60 to-transparent px-5 pt-24 pb-5 @2xl:px-7 @2xl:pb-6">
                    <p className="font-display text-[1.6rem] leading-tight font-semibold tracking-[-0.03em] text-paper @[23.5rem]:text-[1.8rem]">
                      {profile.name}
                    </p>
                    {/* Role and location share the first row; "Remote · Worldwide" sits under the location. */}
                    <div className="mt-1.5 flex flex-col gap-1 @[23.5rem]:flex-row @[23.5rem]:items-start @[23.5rem]:justify-between @[23.5rem]:gap-4 font-mono text-[0.66rem] leading-relaxed tracking-[0.12em] text-mist uppercase">
                      <p>{profile.role || current?.jobTitle}</p>
                      <div className="@[23.5rem]:text-right">
                        {profile.location && <p>{profile.location}</p>}
                        <p>Remote · Worldwide</p>
                      </div>
                    </div>
                  </figcaption>
                </div>
              </figure>
            </Reveal>
          )}

          <div className="flex flex-col justify-center gap-6">
            {blocks.map((paragraph, index) => (
              <p
                key={index}
                data-reveal
                style={{ "--d": `${index * 0.08}s` } as React.CSSProperties}
                className={
                  index === 0
                    ? "text-xl leading-relaxed text-paper/90 @2xl:text-2xl"
                    : "text-base leading-relaxed text-mist @2xl:text-lg"
                }
              >
                {paragraph}
              </p>
            ))}
            <Reveal delay={0.2}>
              <ul className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-line bg-line @xl:grid-cols-3">
                {PRINCIPLES.map(([title, text]) => (
                  <li key={title} className="bg-ink-2 p-5">
                    <p className="font-display text-lg font-semibold">{title}</p>
                    <p className="mt-1 text-sm text-mist">{text}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function splitLead(text: string): string[] {
  // Split only at ". " before a capital letter, so "React.js" or "e.g. this" stay intact.
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z])/).map((sentence) => sentence.trim());
  if (sentences.length <= 2) return [text];
  return [sentences.slice(0, 2).join(" "), sentences.slice(2).join(" ")];
}
