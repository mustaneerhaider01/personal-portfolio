import { Check, MessageSquare } from "lucide-react";

import { BookCallButton } from "@/components/booking/BookCallButton";
import { AskButton } from "@/components/chat/AskButton";
import { Backdrop } from "@/components/ui/Backdrop";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CornerBrackets } from "@/components/ui/CornerBrackets";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { splitWords } from "@/components/ui/SplitWords";
import type { Service } from "@/lib/content";
import { BOOK_CALL_LABEL } from "@/lib/copy";
import { withArticle } from "@/lib/utils";

import { ServiceIcon } from "./ServiceIcon";

/** Page header: breadcrumb, headline and intro, beside the "What's included" card. */
export function ServiceIntro({ service }: { service: Service }) {
  // The service's short list from Sanity, or its outcomes if that's empty.
  const included = service.deliverables.length ? service.deliverables : service.outcomes.map((item) => item.title);

  return (
    <header className="relative overflow-hidden border-b border-divider pt-(--header-h)">
      <Backdrop glow="-top-40 h-144 w-224 bg-[radial-gradient(circle,rgba(255,176,32,0.13),transparent_62%)]" />
      <div className="container-page relative pt-10 pb-16 @4xl:pt-14 @4xl:pb-24">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Services", href: "/#services" },
            { label: service.shortTitle },
          ]}
        />

        <div className="grid gap-12 @5xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] @5xl:items-center @5xl:gap-16">
          <div>
            <Eyebrow>{service.shortTitle}</Eyebrow>
            <h1 data-reveal="words" className="heading-display max-w-[18ch]">
              {splitWords(service.headline)}
            </h1>
            <p
              data-reveal
              style={{ "--d": "0.2s" }}
              className="mt-4 max-w-[62ch] text-base leading-relaxed text-mist @2xl:text-[1.0625rem] @5xl:text-lg"
            >
              {service.intro}
            </p>
          </div>

          <Reveal delay={0.15} className="group relative">
            <CornerBrackets radius="2rem" />
            <aside
              aria-label="What's included"
              className="relative overflow-hidden rounded-3xl border border-line-strong bg-ink-2/80 p-7 backdrop-blur-md @2xl:p-8"
            >
              <div className="flex items-center gap-4">
                <span className="grid size-11 place-items-center rounded-xl border border-ember/40 bg-ember/5 text-ember">
                  <ServiceIcon icon={service.icon} className="size-5" />
                </span>
                <p className="eyebrow">What&apos;s included</p>
              </div>
              <ul className="mt-7 space-y-3.5">
                {included.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-paper/90">
                    <Check className="size-4 shrink-0 text-ember" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 grid gap-3">
                <BookCallButton label={BOOK_CALL_LABEL} className="w-full py-3.5" />
                <AskButton
                  question={`How would you approach ${withArticle(service.projectNoun)} project for my business? What does the process look like?`}
                  className="btn-ghost w-full py-3.5"
                >
                  <MessageSquare className="size-4" aria-hidden /> Ask my AI about this
                </AskButton>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </header>
  );
}
