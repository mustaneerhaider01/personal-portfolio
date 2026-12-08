/** Shared between the chat route (server) and the chat panel (client). */
export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** True for answers served locally from Sanity FAQs (no model call). */
  local?: boolean;
};

export const CHAT_LIMITS = {
  /** Max characters per user message. */
  maxInputChars: 600,
  /** Max characters per assistant turn sent back as history (replies and FAQ answers are shorter). */
  maxAssistantChars: 2000,
  /** How many recent messages are sent to the model. Older turns are dropped. */
  historyWindow: 6,
} as const;
