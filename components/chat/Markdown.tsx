import { Fragment, type ReactNode } from "react";
import { BookCallLink } from "@/components/booking/BookCallLink";
import { CALENDLY_URL } from "@/lib/site";

type Props = { text: string; onAnchor?: (hash: string) => void };

/**
 * Tiny, safe Markdown renderer for chat replies: paragraphs, "- " lists,
 * **bold** and [links](url). No HTML is ever injected.
 */
export function Markdown({ text, onAnchor }: Props) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n").filter((line) => line.trim() !== "");
        const isList = lines.length > 0 && lines.every((line) => /^\s*[-*•]\s+/.test(line) || /^\s*\d+\.\s+/.test(line));
        if (isList) {
          return (
            <ul key={blockIndex} className="my-2 space-y-1.5 pl-1">
              {lines.map((line, index) => (
                <li key={index} className="flex gap-2">
                  <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-ember" />
                  <span>{inline(line.replace(/^\s*(?:[-*•]|\d+\.)\s+/, ""), onAnchor)}</span>
                </li>
              ))}
            </ul>
          );
        }
        // A paragraph followed directly by list lines (no blank line between).
        const firstListLine = lines.findIndex((line) => /^\s*[-*•]\s+/.test(line));
        if (firstListLine > 0) {
          return (
            <Fragment key={blockIndex}>
              <p className="my-2">{inline(lines.slice(0, firstListLine).join(" "), onAnchor)}</p>
              <ul className="my-2 space-y-1.5 pl-1">
                {lines.slice(firstListLine).map((line, index) => (
                  <li key={index} className="flex gap-2">
                    <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-ember" />
                    <span>{inline(line.replace(/^\s*[-*•]\s+/, ""), onAnchor)}</span>
                  </li>
                ))}
              </ul>
            </Fragment>
          );
        }
        return (
          <p key={blockIndex} className="my-2 first:mt-0 last:mb-0">
            {inline(lines.join(" "), onAnchor)}
          </p>
        );
      })}
    </>
  );
}

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

function safeHref(href: string): string | null {
  if (href.startsWith("#") || href.startsWith("/")) return href;
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
  return null;
}

function inline(text: string, onAnchor?: (hash: string) => void): ReactNode[] {
  return text.split(TOKEN).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-paper">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const [, label, rawHref] = link;
      const href = rawHref ? safeHref(rawHref) : null;
      if (!href || !label) return <Fragment key={index}>{label ?? part}</Fragment>;
      if (href.startsWith(CALENDLY_URL)) {
        return (
          <BookCallLink key={index} className="text-ember underline decoration-ember/40 underline-offset-2 hover:decoration-ember">
            {label}
          </BookCallLink>
        );
      }
      const external = /^https?:/i.test(href);
      return (
        <a
          key={index}
          href={href}
          className="text-ember underline decoration-ember/40 underline-offset-2 hover:decoration-ember"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={
            !external && onAnchor
              ? (event) => {
                  // Let Ctrl/⌘-click open internal pages in a new tab.
                  if (!href.startsWith("#") && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
                  event.preventDefault();
                  onAnchor(href);
                }
              : undefined
          }
        >
          {label}
        </a>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}
