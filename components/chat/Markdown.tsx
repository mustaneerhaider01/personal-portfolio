import { Fragment, type ReactNode } from "react";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { CALENDLY_URL } from "@/lib/site";

type OnAnchor = (href: string) => void;
type Props = { text: string; onAnchor?: OnAnchor };

const BULLET = /^\s*[-*•]\s+/;
const LIST_ITEM = /^\s*(?:[-*•]|\d+\.)\s+/;
const LINK_CLASS = "text-ember underline decoration-ember/40 underline-offset-2 hover:decoration-ember";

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
        if (lines.length > 0 && lines.every((line) => LIST_ITEM.test(line))) {
          return <List key={blockIndex} lines={lines} onAnchor={onAnchor} />;
        }
        // A paragraph followed directly by list lines (no blank line between).
        const firstListLine = lines.findIndex((line) => BULLET.test(line));
        if (firstListLine > 0) {
          return (
            <Fragment key={blockIndex}>
              <p className="my-2">{inline(lines.slice(0, firstListLine).join(" "), onAnchor)}</p>
              <List lines={lines.slice(firstListLine)} onAnchor={onAnchor} />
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

function List({ lines, onAnchor }: { lines: string[]; onAnchor?: OnAnchor }) {
  return (
    <ul className="my-2 space-y-1.5 pl-1">
      {lines.map((line, index) => (
        <li key={index} className="flex gap-2">
          <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-ember" />
          <span>{inline(line.replace(LIST_ITEM, ""), onAnchor)}</span>
        </li>
      ))}
    </ul>
  );
}

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

/**
 * Same-site paths and anchors, or http(s), mailto and tel links. "//host" and "/\host"
 * are protocol-relative URLs to another site, so they don't count as same-site paths.
 */
function safeHref(href: string): string | null {
  if (href.startsWith("#")) return href;
  if (href.startsWith("/") && !/^\/[/\\]/.test(href)) return href;
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
  return null;
}

function inline(text: string, onAnchor?: OnAnchor): ReactNode[] {
  return text.split(TOKEN).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-paper">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (!link) return <Fragment key={index}>{part}</Fragment>;

    const [, label, rawHref] = link;
    const href = rawHref ? safeHref(rawHref) : null;
    if (!href || !label) return <Fragment key={index}>{label ?? part}</Fragment>;
    if (href.startsWith(CALENDLY_URL)) {
      return (
        <BookCallLink key={index} className={LINK_CLASS}>
          {label}
        </BookCallLink>
      );
    }
    const external = /^https?:/i.test(href);
    return (
      <a
        key={index}
        href={href}
        className={LINK_CLASS}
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
  });
}
