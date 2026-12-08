import { Plus } from "lucide-react";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionTitle } from "@/components/ui/SectionHeading";
import type { Service } from "@/lib/content";

export function ServiceFaq({ service }: { service: Service }) {
  return (
    <section
      aria-labelledby="faq-title"
      className="container-page grid gap-10 section-y @4xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] @4xl:gap-16"
    >
      <div>
        <Eyebrow>FAQ</Eyebrow>
        <SectionTitle id="faq-title" title={`${service.shortTitle}: common questions.`} className="max-w-[14ch]" />
      </div>
      <div data-reveal className="border-t border-line">
        {service.faqs.map((faq) => (
          <details key={faq.question} className="faq group border-b border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium transition-colors hover:text-ember @2xl:text-xl [&::-webkit-details-marker]:hidden">
              {faq.question}
              <Plus
                className="size-5 shrink-0 text-ember transition-transform duration-300 group-open:rotate-45"
                aria-hidden
              />
            </summary>
            <p className="max-w-[68ch] pb-6 leading-relaxed text-mist">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
