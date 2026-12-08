import type { SiteContent } from "./content";
import { BOOK_CALL_LABEL, CV_LABEL, REPLY_TIME, SEND_DETAILS_LABEL } from "./copy";
import { CONTACT_PATH, CV_PATH, cvFileName } from "./site";

/** Serializable items for the ⌘K command palette (built on the server, searched on the client). */

export type SearchIcon = "book" | "contact" | "chat" | "copy" | "download" | "social" | "page" | "service";

type SearchAction =
  | { type: "link"; href: string; external?: boolean }
  | { type: "chat" }
  | { type: "book" }
  | { type: "copy"; value: string }
  | { type: "download"; href: string; filename: string };

type SearchGroup = "Actions" | "Services" | "Pages";

export type SearchItem = {
  id: string;
  group: SearchGroup;
  title: string;
  hint?: string;
  icon: SearchIcon;
  action: SearchAction;
  /** Extra text matched by the search but not shown. */
  keywords?: string;
};

export const SEARCH_GROUP_ORDER: SearchGroup[] = ["Actions", "Services", "Pages"];

export function buildSearchIndex(content: SiteContent): SearchItem[] {
  const { profile, services, socials } = content;
  const items: SearchItem[] = [
    {
      id: "action-book",
      group: "Actions",
      title: BOOK_CALL_LABEL,
      hint: "Calendly · 30 min",
      icon: "book",
      action: { type: "book" },
      keywords: "book call meeting schedule calendly discovery hire talk consultation",
    },
    {
      id: "action-contact",
      group: "Actions",
      title: SEND_DETAILS_LABEL,
      hint: REPLY_TIME,
      icon: "contact",
      action: { type: "link", href: CONTACT_PATH },
      keywords: "start project hire contact quote work together email message form",
    },
    {
      id: "action-chat",
      group: "Actions",
      title: "Ask the AI assistant",
      hint: "Answers in seconds",
      icon: "chat",
      action: { type: "chat" },
      keywords: "ai chat question assistant",
    },
  ];

  if (profile.email) {
    items.push({
      id: "action-email",
      group: "Actions",
      title: "Copy email address",
      hint: profile.email,
      icon: "copy",
      action: { type: "copy", value: profile.email },
      keywords: "email mail contact",
    });
  }

  items.push({
    id: "action-cv",
    group: "Actions",
    title: CV_LABEL,
    hint: "PDF",
    icon: "download",
    action: { type: "download", href: CV_PATH, filename: cvFileName(profile.name) },
    keywords: "cv resume résumé pdf experience",
  });

  for (const social of socials) {
    items.push({
      id: `social-${social._id}`,
      group: "Actions",
      title: `Open ${social.title}`,
      hint: new URL(social.url).hostname.replace(/^www\./, ""),
      icon: "social",
      action: { type: "link", href: social.url, external: true },
      keywords: "profile social",
    });
  }

  for (const service of services) {
    items.push({
      id: `service-${service.slug}`,
      group: "Services",
      title: service.shortTitle,
      hint: service.headline,
      icon: "service",
      action: { type: "link", href: `/services/${service.slug}` },
      keywords: [service.title, service.summary, ...service.keywords, ...service.stack].join(" "),
    });
  }

  // Real pages only (sections of the home page aren't listed); service pages have their own group.
  items.push(
    { id: "page-home", group: "Pages", title: "Home", hint: "/", icon: "page", action: { type: "link", href: "/" } },
    {
      id: "page-contact",
      group: "Pages",
      title: "Contact",
      hint: CONTACT_PATH,
      icon: "page",
      action: { type: "link", href: CONTACT_PATH },
      keywords: "contact hire email form project",
    },
  );

  return items;
}
