/** Site-wide constants: URLs, routes and settings that aren't content. Copy lives in Sanity. */

import type { SERVICE_ICONS } from "@/sanity/lib/options";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();

/** Free 30-minute discovery call. Opens as a Calendly popup (components/booking/BookCallLink.tsx). */
export const CALENDLY_URL = "https://calendly.com/mustaneerhaiderdev/30min";

/** The CV lives in /public; replace public/cv.pdf to update it. */
export const CV_PATH = "/cv.pdf";
export const cvFileName = (name: string) => `${name.trim().replace(/\s+/g, "-")}-CV.pdf`;

export const CONTACT_PATH = "/contact";

/** Primary navigation: home-page sections, plus Contact, which is its own page. */
export const NAV_ITEMS = [
  { id: "about", label: "About", href: "/#about" },
  { id: "services", label: "Services", href: "/#services" },
  { id: "work", label: "Work", href: "/#work" },
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "contact", label: "Contact", href: CONTACT_PATH },
] as const;

/** Shown on the local-time lines (contact page and footer). */
export const TIME_ZONE = { id: "Asia/Karachi", label: "PKT (UTC+5)" } as const;

export type ServiceIcon = (typeof SERVICE_ICONS)[number]["value"];

/** URL of each service's page (/services/[slug]), by the service's icon. Routes stay in code. */
export const SERVICE_SLUGS: Record<ServiceIcon, string> = {
  apps: "web-mobile-app-development",
  agent: "ai-agent-development",
  rag: "rag-development",
  llm: "llm-integration",
};
