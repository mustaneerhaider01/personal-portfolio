import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { HeadlineFit } from "@/components/hero/HeadlineFit";
import { HeroBackground } from "@/components/hero/HeroBackground";
import { HeroServices } from "@/components/hero/HeroServices";
import { splitWords } from "@/components/ui/SplitWords";
import type { SiteContent } from "@/lib/content";
import { yearsOfExperience } from "@/lib/content";

export function Hero({ content }: { content: SiteContent }) {
  const { profile, projects, skills } = content;
  const years = yearsOfExperience(content);

  const stats = [
    { value: `${years}+`, label: "Years shipping" },
    { value: String(projects.length).padStart(2, "0"), label: "Projects built" },
    { value: String(skills.length), label: "Tools in the kit" },
  ];

  // *Wrapped* words in the headline (from Sanity or the default) get the amber italic accent.
  const headline = profile.headline.split(/\*([^*]+)\*/).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="font-serif font-normal text-ember italic">
        {part}
      </span>
    ) : (
      part
    ),
  );

  return (
    <section aria-labelledby="hero-title" className="grain relative overflow-hidden pt-[var(--header-h)]">
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-20%] left-1/2 h-[60rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,140,40,0.07),transparent_60%)]"
      />
      {/* Ember currents: always flowing; the cursor is a vortex, a click blows a burst outward. */}
      <HeroBackground />

      <div className="hero-exit container-page relative grid grid-cols-[minmax(0,1fr)] min-h-[calc(100svh-var(--header-h))] items-center gap-14 py-12 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,25.5rem)] @5xl:gap-10 @7xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] @7xl:gap-16 @5xl:py-16">
        <div className="relative z-10 flex flex-col items-start gap-7">
          <div>
            <p
              data-reveal
              style={{ "--d": "0.05s" } as React.CSSProperties}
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
                style={{ "--d": "0.1s" } as React.CSSProperties}
                className="max-w-[18ch] text-[clamp(2.5rem,6.2cqi,3.25rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance @3xl:text-[clamp(3.25rem,7.4cqi,4.25rem)] @5xl:text-[clamp(3.5rem,5.2cqi,4.75rem)]"
              >
                {splitWords(headline)}
              </h1>
              {profile.heroIntro && (
                <p
                  data-reveal
                  style={{ "--d": "0.3s" } as React.CSSProperties}
                  className="mt-5 max-w-[var(--headline-w,100%)] [contain:inline-size] text-base leading-[1.6] text-mist @2xl:text-lg"
                >
                  {profile.heroIntro}
                </p>
              )}
            </HeadlineFit>
          </div>

          <div data-reveal style={{ "--d": "0.42s" } as React.CSSProperties} className="flex flex-wrap gap-3">
            <BookCallLink className="btn-primary px-6 py-3.5">
              Book a free discovery call <ArrowUpRight className="size-4" aria-hidden />
            </BookCallLink>
            <Link href="/#work" className="btn-ghost px-6 py-3.5">
              View work <ArrowDownRight className="size-4" aria-hidden />
            </Link>
          </div>

          <dl
            data-reveal
            style={{ "--d": "0.5s" } as React.CSSProperties}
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
        <div className="relative z-10 hidden w-full @5xl:block">
          <div data-reveal style={{ "--d": "0.35s" } as React.CSSProperties}>
            <HeroServices className="w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
