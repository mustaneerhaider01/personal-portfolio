import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionHeading";
import type { Service } from "@/lib/content";
import { pad2 } from "@/lib/utils";

export function ServiceOutcomes({ service }: { service: Service }) {
  return (
    <section aria-labelledby="outcomes-title" className="container-page section-y">
      <Eyebrow>Outcomes</Eyebrow>
      <SectionTitle
        id="outcomes-title"
        title="What you get from this engagement."
        className="mb-12 max-w-[20ch] @4xl:mb-16"
      />
      <ol className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line @2xl:grid-cols-2 @5xl:grid-cols-4">
        {service.outcomes.map((outcome, index) => (
          <Reveal as="li" key={outcome.title} delay={index * 0.06} className="bg-ink p-7 @2xl:p-8">
            <span className="font-mono text-xs text-ember">{pad2(index + 1)}</span>
            <h3 className="mt-8 text-xl font-semibold @2xl:text-[1.35rem]">{outcome.title}</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-mist">{outcome.text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
