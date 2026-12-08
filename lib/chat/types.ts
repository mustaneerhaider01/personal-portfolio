/** Shared between the chat route (server) and the chat panel (client). */
export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  /** True for answers served locally from Sanity FAQs (no model call). */
  local?: boolean;
};

export type FaqChip = { id: string; question: string; answer: string };

export const CHAT_LIMITS = {
  /** Max characters per user message. */
  maxInputChars: 600,
  /** How many recent messages are sent to the model. Older turns are dropped. */
  historyWindow: 6,
} as const;
