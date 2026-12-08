import { ArrowDownRight } from "lucide-react";
import Link from "next/link";

import { BookCallButton } from "@/components/booking/BookCallButton";
import { HeadlineFit } from "@/components/hero/HeadlineFit";
import { HeroProcess } from "@/components/hero/HeroProcess";
import { DECK } from "@/components/hero/HeroScenes";
import { HeroServices, type HeroCard } from "@/components/hero/HeroServices";
import { accent } from "@/components/ui/Accent";
import { splitWords } from "@/components/ui/SplitWords";
import type { SiteContent } from "@/lib/content";
import { yearsOfExperience } from "@/lib/content";
import { BOOK_CALL_LABEL } from "@/lib/copy";
import { pad2 } from "@/lib/utils";

export function Hero({ content }: { content: SiteContent }) {
  const { profile, projects, skills, services } = content;
  const years = yearsOfExperience(content);

  const stats = [
    { value: `${years}+`, label: "Years shipping" },
    { value: pad2(projects.length), label: "Projects built" },
    { value: String(skills.length), label: "Tools in the kit" },
  ];
  // Services that have a card in the hero deck (components/hero/HeroScenes.tsx).
  const cards: HeroCard[] = services
    .filter((service) => service.icon in DECK)
    .map((service) => ({ icon: service.icon, href: `/services/${service.slug}` }));

  return (
    <section aria-labelledby="hero-title" className="grain relative overflow-hidden pt-(--header-h)">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-1/5 left-1/2 size-240 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,140,40,0.07),transparent_60%)]"
      />
      {/* UI pieces drift, then act out the front deck card's process: build a page, run an agent, retrieve. */}
      <HeroProcess />

      <div className="hero-exit container-page relative grid min-h-[calc(100svh-var(--header-h))] grid-cols-1 items-center gap-14 py-12 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,25.5rem)] @5xl:gap-10 @5xl:py-16 @7xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] @7xl:gap-16">
        <div className="relative z-10 flex flex-col items-start gap-7">
          <div>
            <p
              data-reveal
              style={{ "--d": "0.05s" }}
              className="mb-5 flex items-center gap-3 font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase"
            >
              <span aria-hidden className="h-px w-8 bg-ember" />
              {profile.name} · {profile.role}
            </p>
            {/* Sized by the headline: the description never runs past its longest line. */}
            <HeadlineFit className="grid w-fit max-w-full">
              <h1
                id="hero-title"
                data-reveal="words"
                style={{ "--d": "0.1s" }}
                className="max-w-[18ch] text-[clamp(2.5rem,6.2cqi,3.25rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance @3xl:text-[clamp(3.25rem,7.4cqi,4.25rem)] @5xl:text-[clamp(3.5rem,5.2cqi,4.75rem)]"
              >
                {splitWords(accent(profile.headline))}
              </h1>
              {profile.heroIntro && (
                <p
                  data-reveal
                  style={{ "--d": "0.3s" }}
                  className="mt-5 max-w-(--headline-w,100%) text-base leading-[1.6] text-mist contain-[inline-size] @2xl:text-lg"
                >
                  {profile.heroIntro}
                </p>
              )}
            </HeadlineFit>
          </div>

          <div data-reveal style={{ "--d": "0.42s" }} className="flex flex-wrap gap-3">
            <BookCallButton label={BOOK_CALL_LABEL} />
            <Link href="/#work" className="btn-ghost px-6 py-3.5">
              View work <ArrowDownRight className="size-4" aria-hidden />
            </Link>
          </div>

          <dl
            data-reveal
            style={{ "--d": "0.5s" }}
            className="flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-6"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2.5">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-2xl font-semibold tabular-nums">{stat.value}</dd>
                <dd aria-hidden className="font-mono text-[0.62rem] tracking-wider text-dim uppercase">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* The service deck only shows beside the text (1024px+); stacked below it, it just pushes content down. */}
        {cards.length > 0 && (
          <div className="relative z-10 hidden w-full @5xl:block">
            <div data-reveal style={{ "--d": "0.35s" }}>
              <HeroServices cards={cards} className="w-full" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
