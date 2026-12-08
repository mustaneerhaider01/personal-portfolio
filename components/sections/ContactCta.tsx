import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { OpenChatButton } from "@/components/chat/OpenChatButton";
import { splitWords } from "@/components/ui/SplitWords";
import type { SiteContent } from "@/lib/content";
import { CONTACT_PATH } from "@/lib/site";

/** Closing call to action on the home page; the full form lives on /contact. */
export function ContactCta({ content }: { content: SiteContent }) {
  const available = content.profile.availableForWork !== false;
  return (
    <section id="contact" aria-labelledby="cta-title" className="relative overflow-hidden border-t border-divider">
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-56 left-1/2 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,176,32,0.15),transparent_62%)]"
      />
      <div className="container-page relative flex flex-col items-center py-20 text-center @4xl:py-28">
        <p
          data-reveal
          className="mb-8 flex items-center gap-2.5 font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase"
        >
          <span
            aria-hidden
            className={`size-[7px] rounded-full ${available ? "animate-soft-pulse bg-moss motion-reduce:animate-none" : "bg-dim"}`}
          />
          {available ? "Available for new projects" : "Booked for now"}
        </p>
        <h2
          id="cta-title"
          data-reveal="words"
          className="max-w-[24ch] text-[clamp(2.5rem,1.1rem_+_3.6cqi,4.25rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance"
        >
          {splitWords(
            <>
              Have a project in mind? Let&apos;s scope it in{" "}
              <span data-atomic className="font-serif font-normal text-ember italic">
                30 minutes.
              </span>
            </>,
          )}
        </h2>
        <p
          data-reveal
          style={{ "--d": "0.2s" } as React.CSSProperties}
          className="mt-4 max-w-[56ch] text-base leading-[1.6] text-mist @2xl:text-lg"
        >
          Free discovery call. You&apos;ll leave with a clear view of the approach, risks and next steps, whether or
          not we work together. I reply within a day.
        </p>
        <div
          data-reveal
          style={{ "--d": "0.3s" } as React.CSSProperties}
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          <BookCallLink className="btn-primary px-6 py-3.5">
            Book a free discovery call <ArrowUpRight className="size-4" aria-hidden />
          </BookCallLink>
          <Link href={CONTACT_PATH} className="btn-ghost px-6 py-3.5">
            Send project details
          </Link>
        </div>
        <p data-reveal style={{ "--d": "0.4s" } as React.CSSProperties} className="mt-8 text-mist">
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
