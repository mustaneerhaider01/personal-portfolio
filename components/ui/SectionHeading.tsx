import type { ReactNode } from "react";

import { cn, pad2 } from "@/lib/utils";

import { accent } from "./Accent";
import { splitWords } from "./SplitWords";

/** A section's h2: words rise into view one by one; *wrapped* words get the accent. */
export function SectionTitle({ id, title, className }: { id: string; title: string; className?: string }) {
  return (
    <h2 id={id} data-reveal="words" className={cn("heading-section", className)}>
      {splitWords(accent(title))}
    </h2>
  );
}

/** Numbered eyebrow, title and optional intro that open each home-page section. */
export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  index: number;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
}) {
  return (
    <div className="mb-12 @4xl:mb-16">
      <p data-reveal className="eyebrow mb-5 flex items-center gap-3">
        <span className="text-ember">{pad2(index)}</span>
        <span aria-hidden className="h-px w-8 bg-line-strong" />
        {eyebrow}
      </p>
      <SectionTitle id={id} title={title} className="max-w-[24ch]" />
      {intro && (
        <p
          data-reveal
          style={{ "--d": "0.15s" }}
          className="mt-4 max-w-[60ch] text-base leading-relaxed text-mist @2xl:text-lg"
        >
          {intro}
        </p>
      )}
    </div>
  );
}
