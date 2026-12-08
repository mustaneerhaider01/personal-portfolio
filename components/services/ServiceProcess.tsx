import { Backdrop } from "@/components/ui/Backdrop";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionHeading";
import type { Profile } from "@/lib/content";
import { pad2 } from "@/lib/utils";

/** "How we work": the delivery steps from the Profile, shared by every service page. */
export function ServiceProcess({ steps }: { steps: Profile["deliveryProcess"] }) {
  return (
    <section aria-labelledby="process-title" className="relative border-y border-divider">
      <Backdrop />
      <div className="container-page relative section-y">
        <Eyebrow>How we work</Eyebrow>
        <SectionTitle
          id="process-title"
          title="A delivery process built for zero surprises."
          className="max-w-[18ch]"
        />
        <p data-reveal className="mt-5 mb-12 max-w-[60ch] text-lg leading-relaxed text-mist">
          Clear milestones, working demos every week and quality checks at each step, so you always know what&apos;s
          done, what&apos;s next and what it costs.
        </p>
        <ol className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line @2xl:grid-cols-2 @5xl:grid-cols-5">
          {steps.map((step, index) => (
            <Reveal
              as="li"
              key={step.title}
              delay={index * 0.06}
              className="bg-ink p-6 @2xl:p-7 @2xl:last:col-span-2 @5xl:last:col-span-1"
            >
              <span className="font-mono text-xs text-ember">{pad2(index + 1)}</span>
              <h3 className="mt-8 text-xl font-semibold">{step.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-mist">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
