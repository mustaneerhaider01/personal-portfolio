import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { accent } from "./Accent";
import { Eyebrow } from "./Eyebrow";
import { splitWords } from "./SplitWords";

/** A section's h2: words rise into view one by one; *wrapped* words get the accent. */
export function SectionTitle({ id, title, className }: { id: string; title: string; className?: string }) {
  return (
    <h2 id={id} data-reveal="words" className={cn("heading-section", className)}>
      {splitWords(accent(title))}
    </h2>
  );
}

/** Eyebrow, title and optional intro that open each home-page section. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
}) {
  return (
    <div className="mb-12 @4xl:mb-16">
      <Eyebrow>{eyebrow}</Eyebrow>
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
