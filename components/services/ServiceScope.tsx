import { Check } from "lucide-react";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionTitle } from "@/components/ui/SectionHeading";
import type { Service } from "@/lib/content";

/** Deliverables beside use cases and the technology list. */
export function ServiceScope({ service }: { service: Service }) {
  return (
    <section className="border-y border-divider bg-ink-2/40">
      <div className="container-page grid gap-16 section-y @4xl:grid-cols-2 @4xl:gap-14">
        <div>
          <Eyebrow>Deliverables</Eyebrow>
          <SectionTitle id="scope-title" title="Scope, made concrete." className="mb-10" />
          <ul className="border-t border-line">
            {service.scope.map((item, index) => (
              <li
                key={item}
                data-reveal
                style={{ "--d": `${index * 0.05}s` }}
                className="flex gap-4 border-b border-line py-4 text-paper/90 @2xl:text-[1.05rem]"
              >
                <Check className="mt-1 size-4 shrink-0 text-ember" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Eyebrow>Use cases</Eyebrow>
          <SectionTitle id="usecases-title" title="Where it delivers value." className="mb-10" />
          <ul className="grid gap-3">
            {service.useCases.map((item, index) => (
              <li
                key={item}
                data-reveal
                style={{ "--d": `${index * 0.05}s` }}
                className="rounded-2xl border border-line bg-ink-2 px-5 py-4 text-paper/90 transition-colors hover:border-line-strong"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-12">
            <p data-reveal className="eyebrow mb-4">
              Technology
            </p>
            <ul data-reveal className="flex flex-wrap gap-2">
              {service.stack.map((tech) => (
                <li key={tech} className="chip text-paper/85">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
