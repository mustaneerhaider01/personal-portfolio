"use client";

import {
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  CornerDownLeft,
  Download,
  ExternalLink,
  FileText,
  MessageSquare,
  Search,
  Send,
  Wrench,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { openBooking } from "@/components/booking/BookCallLink";
import { useChat } from "@/components/chat/ChatProvider";
import { SEARCH_GROUP_ORDER, type SearchIcon, type SearchItem } from "@/lib/search";
import { cn } from "@/lib/utils";

/**
 * ⌘K / Ctrl+K command palette: jump to pages and services, run quick
 * actions, or send whatever was typed to the AI assistant. Also opens with "/".
 */

const OPEN_EVENT = "palette:open";

/** Open the palette from anywhere (e.g. the header search button). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const ICONS: Record<SearchIcon, typeof Search> = {
  book: CalendarDays,
  contact: Send,
  chat: MessageSquare,
  copy: Copy,
  download: Download,
  social: ExternalLink,
  page: FileText,
  service: Wrench,
};

const subscribeNothing = () => () => {};

/** True on Apple platforms, where the shortcut is ⌘K rather than Ctrl K. */
export function useIsMac(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent),
    () => false,
  );
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every token must start a word somewhere (so "rag" doesn't match "leverages"). */
function score(item: SearchItem, tokens: string[], query: string): number {
  const title = item.title.toLowerCase();
  const haystack = `${title} ${item.hint ?? ""} ${item.keywords ?? ""}`.toLowerCase();
  const startsWord = (text: string, token: string) => new RegExp(`(^|[^a-z0-9])${escapeRegExp(token)}`).test(text);
  if (!tokens.every((token) => startsWord(haystack, token))) return 0;
  if (title.startsWith(query)) return 4;
  if (startsWord(title, query)) return 3;
  if (tokens.every((token) => startsWord(title, token))) return 2;
  return 1;
}

export function CommandPalette({ items }: { items: SearchItem[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const chat = useChat();
  const isMac = useIsMac();
  const listId = useId();

  const show = useCallback(() => {
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setActive(0);
    setCopied(null);
    setOpen(true);
  }, []);
  const hide = useCallback(() => setOpen(false), []);

  // Global shortcuts and the open event.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) hide();
        else show();
      } else if (event.key === "/" && !open && !isTypingTarget(event.target)) {
        event.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, [open, show, hide]);

  // While open: focus the input; afterwards, give focus back. The page behind stays scrollable.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    return () => restoreRef.current?.focus({ preventScroll: true });
  }, [open]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    const normalized = trimmed.toLowerCase();
    const tokens = normalized.split(/\s+/).filter(Boolean);
    if (!tokens.length) return items;

    const matches = items
      .filter((item) => item.id !== "action-chat")
      .map((item) => ({ item, score: score(item, tokens, normalized) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);

    const ask: SearchItem = {
      id: "ask",
      group: "Actions",
      title: `Ask the AI: “${trimmed}”`,
      hint: "Answers in seconds",
      icon: "chat",
      action: { type: "chat" },
    };
    return SEARCH_GROUP_ORDER.flatMap((group) => [
      ...(group === "Actions" ? [ask] : []),
      ...matches.filter((item) => item.group === group),
    ]);
  }, [items, query]);

  const activeIndex = Math.min(active, results.length - 1);
  const activeItem = results[activeIndex];

  // Keep the highlighted row in view while navigating with the keyboard.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-row="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const run = (item: SearchItem | undefined) => {
    if (!item) return;
    const { action } = item;
    if (action.type === "copy") {
      navigator.clipboard
        .writeText(action.value)
        .then(() => {
          setCopied(item.id);
          window.setTimeout(hide, 650);
        })
        .catch(() => {
          hide();
          window.location.href = `mailto:${action.value}`;
        });
      return;
    }
    hide();
    if (action.type === "book") {
      void openBooking();
    } else if (action.type === "download") {
      const link = document.createElement("a");
      link.href = action.href;
      link.download = action.filename;
      document.body.append(link);
      link.click();
      link.remove();
    } else if (action.type === "chat") {
      if (item.id === "ask") chat.ask(query.trim());
      else chat.openAndFocus();
    } else if (action.external) {
      window.open(action.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(action.href);
    }
  };

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const count = results.length;
    if (event.key === "ArrowDown" || (event.key === "Tab" && !event.shiftKey)) {
      event.preventDefault();
      setActive((activeIndex + 1) % count);
    } else if (event.key === "ArrowUp" || (event.key === "Tab" && event.shiftKey)) {
      event.preventDefault();
      setActive((activeIndex - 1 + count) % count);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(activeItem);
    } else if (event.key === "Escape") {
      event.preventDefault();
      hide();
    }
  };

  if (!open) return null;

  const rowOf = new Map(results.map((item, index) => [item.id, index]));
  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center px-3 pt-[max(1rem,10vh)] @container"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) hide();
      }}
    >
      <div aria-hidden className="palette-backdrop pointer-events-none absolute inset-0 bg-ink/75 backdrop-blur-[3px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick search"
        className="palette-panel relative flex max-h-[min(80vh,36rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line-strong bg-ink-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-dim" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            placeholder="Search services, pages… or ask the AI"
            aria-label="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            className="h-14 min-w-0 flex-1 bg-transparent text-[0.95rem] text-paper outline-none placeholder:text-dim"
          />
          <button
            type="button"
            onClick={hide}
            className="rounded-md border border-line-strong px-1.5 py-0.5 font-mono text-[0.65rem] text-dim transition-colors hover:text-paper"
          >
            Esc
          </button>
        </div>

        <div ref={listRef} id={listId} data-lenis-prevent role="listbox" aria-label="Results" className="palette-list min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {SEARCH_GROUP_ORDER.map((group) => {
            const groupItems = results.filter((item) => item.group === group);
            if (!groupItems.length) return null;
            return (
              <div key={group} role="group" aria-label={group}>
                <p aria-hidden className="px-3 pt-3 pb-1.5 font-mono text-[0.62rem] tracking-[0.16em] text-dim uppercase">
                  {group}
                </p>
                {groupItems.map((item) => {
                  const index = rowOf.get(item.id) ?? 0;
                  const Icon = copied === item.id ? Check : ICONS[item.icon];
                  const selected = index === activeIndex;
                  return (
                    <div
                      key={item.id}
                      id={`${listId}-${item.id}`}
                      role="option"
                      aria-selected={selected}
                      data-row={index}
                      onPointerMove={() => index !== activeIndex && setActive(index)}
                      onClick={() => run(item)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150",
                        selected ? "bg-ember/10 text-paper" : "text-paper/70",
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", selected ? "text-ember" : "text-dim")} aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                      {(copied === item.id || item.hint) && (
                        <span className="hidden max-w-[45%] shrink-0 truncate text-xs text-dim @md:block">
                          {copied === item.id ? "Copied to clipboard" : item.hint}
                        </span>
                      )}
                      <ArrowRight
                        className={cn("size-3.5 shrink-0 text-ember transition-opacity", selected ? "opacity-100" : "opacity-0")}
                        aria-hidden
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="hidden items-center justify-between gap-4 border-t border-line px-4 py-2.5 font-mono text-[0.65rem] text-dim @md:flex">
          <span className="flex items-center gap-1.5">
            ↑↓ navigate · <CornerDownLeft className="size-3" aria-hidden /> open · esc close
          </span>
          <span>{isMac ? "⌘ K" : "Ctrl K"}</span>
        </div>
      </div>
    </div>
  );
}

/** Header button that opens the palette: a pill with the shortcut, or an icon on small screens. */
export function SearchTrigger({ className }: { className?: string }) {
  const isMac = useIsMac();
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      aria-label="Search"
      aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
      data-testid="search-trigger"
      className={cn(
        "group flex h-10 items-center gap-2 rounded-full border border-line-strong text-mist transition-colors hover:border-ember/60 hover:text-paper",
        "w-10 justify-center @2xl:w-auto @2xl:px-3.5",
        className,
      )}
    >
      <Search className="size-4" aria-hidden />
      <kbd className="hidden font-mono text-[0.7rem] tracking-wide @2xl:inline">{isMac ? "⌘ K" : "Ctrl K"}</kbd>
    </button>
  );
}
