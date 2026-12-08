import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Reveal } from "./Reveal";
import { splitWords } from "./SplitWords";

type Props = {
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  className?: string;
  aside?: ReactNode;
};

export function SectionHeading({ index, eyebrow, title, intro, id, className, aside }: Props) {
  return (
    <div className={cn("mb-12 grid gap-6 @4xl:mb-16 @4xl:grid-cols-[1fr_auto] @4xl:items-end", className)}>
      <div>
        <p data-reveal className="eyebrow mb-5 flex items-center gap-3">
          <span className="text-ember">{index}</span>
          <span aria-hidden className="h-px w-8 bg-line-strong" />
          {eyebrow}
        </p>
        <h2
          id={id}
          data-reveal="words"
          className="max-w-[24ch] text-[clamp(2.1rem,1.3rem_+_2.8cqi,3rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-balance"
        >
          {splitWords(title)}
        </h2>
        {intro && (
          <p
            data-reveal
            style={{ "--d": "0.15s" } as React.CSSProperties}
            className="mt-4 max-w-[60ch] text-base leading-relaxed text-mist @2xl:text-lg"
          >
            {intro}
          </p>
        )}
      </div>
      {aside && <Reveal delay={0.1}>{aside}</Reveal>}
    </div>
  );
}
