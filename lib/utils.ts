export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** 1 → "01": the two-digit counters on cards, steps and nav items. */
export const pad2 = (value: number) => String(value).padStart(2, "0");

/** "a role" or "an engineer". */
export const withArticle = (word: string) => `${/^[aeiou]/i.test(word) ? "an" : "a"} ${word}`;

/** First word of a full name. */
export const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] ?? name;

const monthYear = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

export function formatMonthYear(date: string | null | undefined): string | null {
  if (!date) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : monthYear.format(parsed);
}

/** "2 yrs 3 mos" style duration between two ISO dates (end defaults to now). */
export function formatDuration(start: string, end?: string | null): string {
  const from = new Date(`${start}T00:00:00Z`);
  const to = end ? new Date(`${end}T00:00:00Z`) : new Date();
  let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
  months = Math.max(1, months);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? "s" : ""}`);
  return parts.join(" ");
}

/** First sentence (or up to `max` chars) of a longer text, for cards and meta descriptions. */
export function excerpt(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const sentence = clean.match(/^.+?[.!?](\s|$)/)?.[0]?.trim() ?? clean;
  const base = sentence.length <= max ? sentence : clean;
  if (base.length <= max) return base;
  return `${base.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** Splits text into paragraphs at blank lines. */
export const paragraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
