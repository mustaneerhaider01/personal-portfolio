"use client";

import { ArrowUp, RotateCcw, Sparkles, Square, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { CHAT_LIMITS } from "@/lib/chat/types";
import { cn } from "@/lib/utils";

import { useChat } from "./ChatProvider";
import { Markdown } from "./Markdown";

export function ChatPanel({ name }: { name: string }) {
  const {
    open,
    setOpen,
    messages,
    status,
    ask,
    askFaq,
    stop,
    reset,
    faqs,
    draft,
    setDraft,
    inputRef,
    goToAnchor,
  } = useChat();
  const listRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const firstName = name.split(" ")[0] ?? name;
  const streaming = status === "streaming";
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.content));
  const remainingFaqs = faqs.filter((faq) => !asked.has(faq.question));

  // Follow the conversation as it streams.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    list.scrollTo({ top: list.scrollHeight, behavior: streaming ? "auto" : "smooth" });
  }, [messages, streaming]);

  // Auto-size the textarea.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
  }, [draft, inputRef]);

  const submit = () => {
    if (streaming) return;
    ask(draft);
  };

  return (
    <aside
      id="chat-panel"
      aria-labelledby={titleId}
      inert={!open}
      data-state={open ? "open" : "closed"}
      data-testid="chat-panel"
      className={cn(
        "fixed z-50 flex flex-col bg-ink-2 text-paper",
        // Phones: full-screen sheet.
        // Closed is also visibility: hidden, so resizing across the md breakpoint (where the closed
        // state changes from faded to slid-out) can never flash the panel. Visibility only transitions
        // on close (it flips after the slide-out); on open it is visible at once, so the input can take focus.
        "inset-0 h-dvh duration-500 ease-out-expo",
        open
          ? "visible translate-y-0 opacity-100 transition-[transform,translate,scale,opacity]"
          : "pointer-events-none invisible translate-y-6 opacity-0 transition-[transform,translate,scale,opacity,visibility]",
        // md+: a column on the right that the page makes room for.
        "md:inset-y-0 md:right-0 md:left-auto md:w-[var(--chat-w)] md:border-l md:border-line md:opacity-100",
        open ? "md:translate-x-0" : "md:translate-x-full md:translate-y-0",
        "motion-reduce:transition-none",
      )}
    >
      <header className="flex items-center gap-3 border-b border-line px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="relative grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-ember to-ember-deep text-ink">
          <Sparkles className="size-4" aria-hidden />
          <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-ink-2 bg-moss" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="truncate font-display text-base font-semibold">
            Ask about {firstName}
          </h2>
          <p className="truncate text-xs text-mist">Answers come from this site only</p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={reset}
            className="grid size-9 place-items-center rounded-full text-mist transition-colors hover:bg-white/5 hover:text-paper"
            aria-label="Start a new conversation"
            title="New conversation"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid size-9 place-items-center rounded-full text-mist transition-colors hover:bg-white/5 hover:text-paper"
          aria-label="Close chat"
          data-testid="chat-close"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      <div
        ref={listRef}
        data-lenis-prevent
        className="flex-1 overflow-y-auto overscroll-contain px-4 py-5"
        aria-live="polite"
        aria-busy={streaming}
        data-testid="chat-messages"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col gap-5">
            <div className="rounded-2xl border border-line bg-white/[0.02] p-4 text-sm leading-relaxed text-mist">
              <p>
                Hi! I&apos;m an AI assistant trained on {firstName}&apos;s portfolio. Ask about experience, projects,
                skills or services, or pick a question below.
              </p>
            </div>
            <FaqList faqs={faqs} onPick={askFaq} />
          </div>
        ) : (
          <ol className="flex flex-col gap-4">
            {messages.map((message, index) => {
              const isLast = index === messages.length - 1;
              return (
                <li
                  key={message.id}
                  className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
                  data-role={message.role}
                >
                  <div
                    className={cn(
                      "max-w-[88%] text-sm leading-relaxed",
                      message.role === "user"
                        ? "rounded-2xl rounded-br-md bg-paper px-3.5 py-2.5 text-ink"
                        : "rounded-2xl rounded-bl-md border border-line bg-white/[0.03] px-3.5 py-2.5 text-paper/90",
                    )}
                  >
                    {message.role === "assistant" ? (
                      <>
                        {message.content ? (
                          <Markdown text={message.content} onAnchor={goToAnchor} />
                        ) : (
                          <TypingDots />
                        )}
                        {streaming && isLast && message.content && (
                          <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-ember" />
                        )}
                        {message.local && (
                          <span className="mt-2 block font-mono text-[0.62rem] tracking-wider text-dim uppercase">
                            Instant answer
                          </span>
                        )}
                      </>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="border-t border-line px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {messages.length > 0 && remainingFaqs.length > 0 && (
          <div className="mask-fade-x -mx-3 mb-2.5 flex gap-2 overflow-x-auto px-3 scrollbar-none">
            {remainingFaqs.map((faq) => (
              <button
                key={faq.id}
                type="button"
                onClick={() => askFaq(faq)}
                disabled={streaming}
                className="chip shrink-0 transition-colors hover:border-ember/50 hover:text-paper"
              >
                {faq.question}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="flex items-end gap-2 rounded-2xl border border-line bg-ink-3 p-1.5 pl-3.5 transition-colors focus-within:border-ember/50"
        >
          <label htmlFor="chat-input" className="sr-only">
            Your question
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={CHAT_LIMITS.maxInputChars}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit();
              }
            }}
            placeholder={`Ask about ${firstName}'s work…`}
            className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-2 text-[0.95rem] text-paper outline-none placeholder:text-dim md:text-sm"
            data-testid="chat-input"
          />
          {streaming ? (
            <button
              type="button"
              onClick={stop}
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-paper transition-colors hover:bg-white/15"
              aria-label="Stop generating"
            >
              <Square className="size-3.5 fill-current" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim()}
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-ember text-ink transition-[opacity,transform,translate,scale] hover:bg-paper active:scale-95 disabled:opacity-30"
              aria-label="Send message"
              data-testid="chat-send"
            >
              <ArrowUp className="size-4" aria-hidden />
            </button>
          )}
        </form>
        <p className="mt-2 px-1 text-center text-[0.68rem] text-dim">
          AI can make mistakes. Prefer a human?{" "}
          <a
            href="/contact"
            onClick={(event) => {
              event.preventDefault();
              goToAnchor("/contact");
            }}
            className="text-mist underline underline-offset-2 hover:text-paper"
          >
            Contact {firstName}
          </a>
        </p>
      </div>
    </aside>
  );
}

function FaqList({ faqs, onPick }: { faqs: ReturnType<typeof useChat>["faqs"]; onPick: ReturnType<typeof useChat>["askFaq"] }) {
  if (!faqs.length) return null;
  return (
    <div>
      <p className="eyebrow mb-3">Suggested</p>
      <ul className="flex flex-col gap-2" data-testid="chat-faqs">
        {faqs.map((faq) => (
          <li key={faq.id}>
            <button
              type="button"
              onClick={() => onPick(faq)}
              className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-white/[0.02] px-4 py-3 text-left text-sm text-paper/90 transition-colors hover:border-ember/40 hover:bg-white/[0.04]"
            >
              {faq.question}
              <ArrowUp
                className="size-4 shrink-0 rotate-45 text-dim transition-transform group-hover:translate-x-0.5 group-hover:text-ember"
                aria-hidden
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex gap-1 py-1.5" role="status" aria-label="Assistant is typing">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="size-1.5 animate-bounce rounded-full bg-mist motion-reduce:animate-none"
          style={{ animationDelay: `${dot * 120}ms` }}
        />
      ))}
    </span>
  );
}
