/** Site-wide constants that don't live in Sanity. */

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

/** Primary navigation: home-page sections, plus Contact, which is its own page. */
export const NAV_ITEMS = [
  { id: "about", label: "About", href: "/#about" },
  { id: "services", label: "Services", href: "/#services" },
  { id: "work", label: "Work", href: "/#work" },
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "contact", label: "Contact", href: "/contact" },
] as const;

export const CONTACT_PATH = "/contact";
/** Shown on the contact page's local-time line. */
export const TIME_ZONE = { id: "Asia/Karachi", label: "PKT (UTC+5)" } as const;

export type ServiceIcon = "apps" | "agent" | "rag" | "llm";

/** URL of each service's page (/services/[slug]). Routes stay in code; the content lives in Sanity. */
export const SERVICE_SLUGS: Record<ServiceIcon, string> = {
  apps: "web-mobile-app-development",
  agent: "ai-agent-development",
  rag: "rag-development",
  llm: "llm-integration",
};

/** A service, all of it edited in Sanity: its home card and its own page. */
export type Service = {
  _id: string;
  /** URL slug of the detail page, /services/[slug]. */
  slug: string;
  icon: ServiceIcon;
  /* Home card */
  title: string;
  summary: string;
  /** Short list for the "What's included" panel. */
  deliverables: string[];
  /* Service page */
  shortTitle: string;
  headline: string;
  intro: string;
  /** Fits "Let's scope your ___ project." */
  projectNoun: string;
  outcomes: Array<{ title: string; text: string }>;
  scope: string[];
  useCases: string[];
  stack: string[];
  faqs: Array<{ question: string; answer: string }>;
  keywords: string[];
};
