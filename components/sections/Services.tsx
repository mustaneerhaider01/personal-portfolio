import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { ServiceIcon } from "@/components/services/ServiceIcon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Service } from "@/lib/content";
import { pad2 } from "@/lib/utils";

export function Services({ services }: { services: Service[] }) {
  return (
    <section id="services" aria-labelledby="services-title" className="relative border-t border-divider section-y">
      <div className="container-page">
        <SectionHeading
          id="services-title"
          index={2}
          eyebrow="Services"
          title="What I can build *for you*"
          intro="Hands-on engineering for businesses, from the first prototype to a product in production."
        />

        {/* One bordered panel split into cells; what each service includes lives on its own page. */}
        <ol className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line @3xl:grid-cols-2 @6xl:grid-cols-4">
          {services.map((service, index) => (
            <Reveal as="li" key={service._id} delay={index * 0.06} className="h-full bg-ink">
              <article
                data-spotlight
                data-cursor-label="View"
                className="group relative flex h-full flex-col p-6 transition-colors duration-300 hover:bg-ink-2 @2xl:p-7"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-xl border border-line-strong bg-ink-3 text-ember transition-colors group-hover:border-ember/40">
                    <ServiceIcon icon={service.icon} className="size-[1.1rem]" />
                  </span>
                  <span className="font-mono text-xs text-dim">{pad2(index + 1)}</span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-[-0.02em] @2xl:text-[1.35rem]">
                  <Link href={`/services/${service.slug}`} className="after:absolute after:inset-0">
                    {service.title}
                  </Link>
                </h3>
                <p className="mt-2.5 text-[0.95rem] leading-relaxed text-mist">{service.summary}</p>
                <span
                  aria-hidden
                  className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-medium text-paper transition-colors group-hover:text-ember @3xl:mt-auto @3xl:pt-6"
                >
                  Explore service
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </article>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
