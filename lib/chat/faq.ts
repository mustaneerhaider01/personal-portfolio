import type { SiteContent } from "@/lib/content";

import type { FaqChip } from "./types";

/**
 * Suggested questions for the chat: the FAQ documents in Sanity, in their Studio
 * order. Answers are shown as written, instantly, without calling the model.
 */
export function buildFaqChips(content: SiteContent, limit = 5): FaqChip[] {
  return content.faqs.slice(0, limit).map((faq) => ({ id: faq._id, question: faq.question, answer: faq.answer }));
}
