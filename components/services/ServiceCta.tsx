import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BookCallButton } from "@/components/booking/BookCallButton";
import { accent } from "@/components/ui/Accent";
import { AvailabilityDot } from "@/components/ui/AvailabilityDot";
import { Backdrop } from "@/components/ui/Backdrop";
import { splitWords } from "@/components/ui/SplitWords";
import type { Service } from "@/lib/content";
import { AVAILABILITY, BOOK_CALL_LABEL, SEND_DETAILS_LABEL } from "@/lib/copy";
import { CONTACT_PATH } from "@/lib/site";

/** Links to the other services. */
export function OtherServices({ services, title }: { services: Service[]; title: string }) {
  if (!services.length) return null;
  return (
    <nav aria-label={title} className="border-t border-divider">
      <div className="container-page py-12">
        <p className="eyebrow mb-5">{title}</p>
        <ul className="flex flex-wrap gap-3">
          {services.map((other) => (
            <li key={other._id}>
              <Link
                href={`/services/${other.slug}`}
                className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm text-paper/90 transition-colors hover:border-ember hover:text-ember"
              >
                {other.shortTitle}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** Closing call to action of a service page. */
export function ServiceCta({ service, available }: { service: Service; available: boolean }) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden border-t border-divider">
      <Backdrop glow="-top-48 h-120 w-200 bg-[radial-gradient(circle,rgba(255,176,32,0.14),transparent_62%)]" />
      <div className="container-page relative flex flex-col items-center py-20 text-center @4xl:py-28">
        <p data-reveal className="eyebrow mb-6 flex items-center gap-2.5">
          <AvailabilityDot available={available} />
          {available ? AVAILABILITY.available : AVAILABILITY.booked}
        </p>
        <h2 id="cta-title" data-reveal="words" className="heading-display max-w-[24ch]">
          {splitWords(accent(`Let's scope your *${service.projectNoun}* project.`, { atomic: true }))}
        </h2>
        <p data-reveal className="mt-4 max-w-[52ch] text-lg leading-relaxed text-mist">
          A free 30-minute call. You&apos;ll leave with a clear view of the approach, the risks and the next steps,
          whether or not we work together.
        </p>
        <div data-reveal className="mt-10 flex flex-wrap justify-center gap-3">
          <BookCallButton label={BOOK_CALL_LABEL} />
          <Link href={CONTACT_PATH} className="btn-ghost px-6 py-3.5">
            {SEND_DETAILS_LABEL}
          </Link>
        </div>
      </div>
    </section>
  );
}
