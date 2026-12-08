import type { ReactNode } from "react";

const ACCENT_CLASS = "font-serif font-normal text-ember italic";

/**
 * Renders text where *wrapped* words get the amber serif-italic accent (the hero headline from Sanity, section titles).
 * With `atomic`, each accent is revealed as one unit instead of word by word (see splitWords).
 */
export function accent(text: string, { atomic = false }: { atomic?: boolean } = {}): ReactNode[] {
  return text.split(/\*([^*]+)\*/).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className={ACCENT_CLASS} data-atomic={atomic || undefined}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
