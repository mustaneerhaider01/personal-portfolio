import Link from "next/link";

import { BookCallButton } from "@/components/booking/BookCallButton";
import { OpenChatButton } from "@/components/chat/OpenChatButton";
import { accent } from "@/components/ui/Accent";
import { AvailabilityDot } from "@/components/ui/AvailabilityDot";
import { Backdrop } from "@/components/ui/Backdrop";
import { splitWords } from "@/components/ui/SplitWords";
import type { SiteContent } from "@/lib/content";
import { AVAILABILITY, BOOK_CALL_LABEL, SEND_DETAILS_LABEL } from "@/lib/copy";
import { CONTACT_PATH } from "@/lib/site";

/** Closing call to action on the home page; the full form lives on /contact. */
export function ContactCta({ content }: { content: SiteContent }) {
  const available = content.profile.availableForWork !== false;
  return (
    <section id="contact" aria-labelledby="cta-title" className="relative overflow-hidden border-t border-divider">
      <Backdrop glow="-top-56 h-136 w-240 bg-[radial-gradient(circle,rgba(255,176,32,0.15),transparent_62%)]" />
      <div className="container-page relative flex flex-col items-center py-20 text-center @4xl:py-28">
        <p
          data-reveal
          className="mb-8 flex items-center gap-2.5 font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase"
        >
          <AvailabilityDot available={available} />
          {available ? AVAILABILITY.available : AVAILABILITY.booked}
        </p>
        <h2 id="cta-title" data-reveal="words" className="heading-display max-w-[24ch]">
          {splitWords(accent("Have a project in mind? Let's scope it in *30 minutes.*", { atomic: true }))}
        </h2>
        <p
          data-reveal
          style={{ "--d": "0.2s" }}
          className="mt-4 max-w-[56ch] text-base leading-[1.6] text-mist @2xl:text-lg"
        >
          Free discovery call. You&apos;ll leave with a clear view of the approach, risks and next steps, whether or not
          we work together. I reply within a day.
        </p>
        <div data-reveal style={{ "--d": "0.3s" }} className="mt-10 flex flex-wrap justify-center gap-3">
          <BookCallButton label={BOOK_CALL_LABEL} />
          <Link href={CONTACT_PATH} className="btn-ghost px-6 py-3.5">
            {SEND_DETAILS_LABEL}
          </Link>
        </div>
        <p data-reveal style={{ "--d": "0.4s" }} className="mt-8 text-mist">
          Not ready to talk yet?{" "}
          <OpenChatButton className="text-ember underline-offset-4 transition-colors hover:underline">
            Ask my AI assistant
          </OpenChatButton>
          .
        </p>
      </div>
    </section>
  );
}
