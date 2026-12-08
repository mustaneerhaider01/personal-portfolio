"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { CHAT_LIMITS, type ChatMessage } from "@/lib/chat/types";
import type { Faq } from "@/lib/content";
import { scrollToElement } from "@/lib/smooth-scroll";

type Status = "idle" | "streaming" | "error";

type ChatContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** Open the panel and send a question to the model. */
  ask: (question: string) => void;
  /** Answer a suggested question locally, without calling the model. */
  askFaq: (faq: Faq) => void;
  /** Open the panel and focus the input. */
  openAndFocus: (draft?: string) => void;
  messages: ChatMessage[];
  status: Status;
  stop: () => void;
  reset: () => void;
  faqs: Faq[];
  draft: string;
  setDraft: (value: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  goToAnchor: (hash: string) => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

const STORAGE_KEY = "mh-chat-v1";
const MOBILE_QUERY = "(max-width: 47.99rem)";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random());

/** sessionStorage is editable by anyone with devtools: only restore well-formed messages. */
function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const { id, role, content } = value as Record<string, unknown>;
  return typeof id === "string" && (role === "user" || role === "assistant") && typeof content === "string";
}

export function useChat(): ChatContextValue {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used inside <ChatProvider>");
  return context;
}

export function ChatProvider({ faqs, children }: { faqs: Faq[]; children: ReactNode }) {
  const [open, setOpenState] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const restored = useRef(false);
  const router = useRouter();

  /**
   * Returns this tab's saved conversation the first time it's called, then [].
   * Called from event handlers (not an effect) so the first render matches the
   * server, and outside state updaters so Strict Mode's double-invoke is safe.
   */
  const takeSaved = useCallback((): ChatMessage[] => {
    if (restored.current) return [];
    restored.current = true;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      const parsed = saved ? (JSON.parse(saved) as unknown) : null;
      return Array.isArray(parsed) ? parsed.filter(isChatMessage).slice(-30) : [];
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (!restored.current || status === "streaming") return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Storage full or disabled: the chat still works, it just won't persist.
    }
  }, [messages, status]);

  const restore = useCallback(() => {
    const saved = takeSaved();
    if (saved.length) setMessages((current) => [...saved, ...current]);
  }, [takeSaved]);
  const setOpen = useCallback(
    (value: boolean) => {
      if (value) restore();
      setOpenState(value);
    },
    [restore],
  );
  const toggle = useCallback(() => {
    restore();
    setOpenState((value) => !value);
  }, [restore]);

  // Full-screen on phones: lock page scroll and make the page inert behind it.
  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".site-main");
    const media = window.matchMedia(MOBILE_QUERY);
    const apply = () => {
      const lock = open && media.matches;
      document.documentElement.style.overflow = lock ? "hidden" : "";
      if (main) main.inert = lock;
    };
    apply();
    media.addEventListener("change", apply);
    return () => {
      media.removeEventListener("change", apply);
      document.documentElement.style.overflow = "";
      if (main) main.inert = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenState(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const focusInput = useCallback(() => {
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, []);

  const openAndFocus = useCallback(
    (nextDraft?: string) => {
      restore();
      setOpenState(true);
      if (nextDraft !== undefined) setDraft(nextDraft);
      focusInput();
    },
    [focusInput, restore],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    restored.current = true;
    setMessages([]);
    setStatus("idle");
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [stop]);

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim().slice(0, CHAT_LIMITS.maxInputChars);
      if (!text || abortRef.current) return;
      setOpenState(true);
      setDraft("");

      const userMessage: ChatMessage = { id: uid(), role: "user", content: text };
      const assistantId = uid();
      const base = [...takeSaved(), ...messages];
      // Locally answered FAQ turns are sent too: they're real context for the model.
      const history = [...base, userMessage]
        .slice(-CHAT_LIMITS.historyWindow)
        .map(({ role, content }) => ({ role, content }));

      setMessages([...base, userMessage, { id: assistantId, role: "assistant", content: "" }]);
      setStatus("streaming");

      const controller = new AbortController();
      abortRef.current = controller;
      const append = (chunk: string) =>
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId ? { ...message, content: message.content + chunk } : message,
          ),
        );

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          append(data?.error ?? "Sorry, something went wrong. Please try again.");
          setStatus("error");
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          append(decoder.decode(value, { stream: true }));
        }
        setStatus("idle");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          setStatus("idle");
        } else {
          append("I couldn't reach the server. Check your connection and try again.");
          setStatus("error");
        }
      } finally {
        abortRef.current = null;
        setMessages((current) =>
          current.filter((message) => !(message.id === assistantId && message.content.trim() === "")),
        );
      }
    },
    [messages, takeSaved],
  );

  const askFaq = useCallback(
    (faq: Faq) => {
      const saved = takeSaved();
      setOpenState(true);
      setMessages((current) => [
        ...saved,
        ...current,
        { id: uid(), role: "user", content: faq.question },
        { id: uid(), role: "assistant", content: faq.answer, local: true },
      ]);
    },
    [takeSaved],
  );

  /** Follow an internal link from the chat: "#section", "/#section" or a page path like "/contact". */
  const goToAnchor = useCallback(
    (href: string) => {
      const isMobile = window.matchMedia(MOBILE_QUERY).matches;
      if (isMobile) setOpenState(false);
      const onHome = window.location.pathname === "/";
      const hash = href.startsWith("#") ? href : onHome && href.startsWith("/#") ? href.slice(1) : null;
      if (!hash) {
        router.push(href);
        return;
      }
      const target = document.querySelector(hash);
      if (!target) return;
      // Wait for the panel to close on phones so the page can scroll again.
      window.setTimeout(
        () => {
          scrollToElement(target);
          history.replaceState(null, "", hash);
        },
        isMobile ? 60 : 0,
      );
    },
    [router],
  );

  const value = useMemo<ChatContextValue>(
    () => ({
      open,
      setOpen,
      toggle,
      ask,
      askFaq,
      openAndFocus,
      messages,
      status,
      stop,
      reset,
      faqs,
      draft,
      setDraft,
      inputRef,
      goToAnchor,
    }),
    [open, setOpen, toggle, ask, askFaq, openAndFocus, messages, status, stop, reset, faqs, draft, goToAnchor],
  );

  return (
    <ChatContext value={value}>
      <div className="site-shell" data-chat={open ? "open" : "closed"}>
        {children}
      </div>
    </ChatContext>
  );
}
