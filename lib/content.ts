import "server-only";

import { cache } from "react";

import type { SITE_CONTENT_QUERY_RESULT } from "@/sanity.types";
import { sanityFetch } from "@/sanity/lib/live";
import { PROJECT_VISUALS, SKILL_CATEGORIES } from "@/sanity/lib/options";
import { SITE_CONTENT_QUERY } from "@/sanity/lib/queries";

import { SERVICE_SLUGS } from "./site";
import { firstNameOf } from "./utils";

/*
 * App-facing content types. They are the generated query types (sanity.types.ts,
 * `npm run typegen`) with optional fields defaulted and a few derived values added,
 * so components never deal with nulls the content model already rules out.
 */

type Raw = SITE_CONTENT_QUERY_RESULT;
type RawSkill = Raw["skills"][number];
type RawService = Raw["services"][number];
type RawProfile = NonNullable<Raw["profile"]>;

type SkillCategory = (typeof SKILL_CATEGORIES)[number]["value"];
export type Skill = RawSkill & { category: SkillCategory };
export type ProjectVisualKind = (typeof PROJECT_VISUALS)[number]["value"];
export type Project = Omit<Raw["projects"][number], "technologies" | "visual"> & {
  technologies: Skill[];
  /** The animated scene for the card and case-study hero: from Sanity, or inferred. */
  visual: ProjectVisualKind;
};
export type Experience = Omit<Raw["experiences"][number], "technologies"> & { technologies: Skill[] };
export type Profile = Omit<RawProfile, "heroIntro" | "deliveryProcess"> & {
  firstName: string;
  heroIntro: string;
  deliveryProcess: NonNullable<RawProfile["deliveryProcess"]>;
};
export type Faq = Raw["faqs"][number];

type ListField = "deliverables" | "outcomes" | "scope" | "useCases" | "stack" | "faqs" | "keywords";

/** A service, all of it edited in Sanity: its home card and its own page. */
export type Service = Omit<RawService, ListField> & {
  /** URL slug of the detail page, /services/[slug]. */
  slug: string;
} & { [K in ListField]: NonNullable<RawService[K]> };

export type SiteContent = {
  profile: Profile;
  socials: Raw["socials"];
  experiences: Experience[];
  projects: Project[];
  skills: Skill[];
  services: Service[];
  faqs: Faq[];
};

const CATEGORY_HINTS: Array<[RegExp, SkillCategory]> = [
  [/claude|openai|llm|langchain|mcp|rag|agent|\bai\b/i, "ai"],
  [/react native|expo|swift|kotlin|flutter/i, "mobile"],
  [/react|next|html|css|tailwind|javascript|typescript|vue|svelte/i, "frontend"],
  [/node|nest|express|graphql|stripe|firebase|supabase|sanity/i, "backend"],
  [/postgres|mongo|mysql|redis|drizzle|prisma|sequelize/i, "data"],
];

/** The skill's category from Sanity, or one inferred from its title when it's left empty. */
const toSkill = (skill: RawSkill): Skill => ({
  ...skill,
  category: skill.category ?? CATEGORY_HINTS.find(([pattern]) => pattern.test(skill.title))?.[1] ?? "tools",
});

function toService(service: RawService): Service {
  return {
    ...service,
    // Sanity validation keeps icons unique, so each service gets its own URL.
    slug: SERVICE_SLUGS[service.icon],
    deliverables: service.deliverables ?? [],
    outcomes: service.outcomes ?? [],
    scope: service.scope ?? [],
    useCases: service.useCases ?? [],
    stack: service.stack ?? [],
    faqs: service.faqs ?? [],
    keywords: service.keywords ?? [],
  };
}

/** Checked in order against the title and summary when a project has no visual set. */
const VISUAL_HINTS: Array<[RegExp, ProjectVisualKind]> = [
  [/\bmcp\b|\bai agents?\b|\bllms?\b|\brag\b|chatbot|\bai assistants?\b/i, "agent"],
  [/\bmaps?\b|geospatial|leaflet|tracker/i, "map"],
  [/\bcourses?\b|\blessons?\b|learning/i, "lessons"],
  [/\bstreaming\b|movies?\b|video|\bfilms?\b|music|podcast/i, "media"],
  [/react native|\bexpo\b|\bmobile\b|\bios\b|android/i, "mobile"],
  [/\bbuilder\b|customi[sz]e|configurator/i, "layers"],
];

function toProject(project: Raw["projects"][number]): Project {
  const text = `${project.title} ${project.summary}`;
  return {
    ...project,
    technologies: (project.technologies ?? []).map(toSkill),
    visual: project.visual ?? VISUAL_HINTS.find(([pattern]) => pattern.test(text))?.[1] ?? "dashboard",
  };
}

function normalizeContent(raw: Raw): SiteContent {
  if (!raw.profile) throw new Error("Sanity has no pageInfo document. Create the Profile in /studio.");
  return {
    profile: {
      ...raw.profile,
      firstName: firstNameOf(raw.profile.name),
      heroIntro: raw.profile.heroIntro ?? "",
      deliveryProcess: raw.profile.deliveryProcess ?? [],
    },
    socials: raw.socials,
    experiences: raw.experiences.map((experience) => ({
      ...experience,
      technologies: (experience.technologies ?? []).map(toSkill),
    })),
    projects: raw.projects.map(toProject),
    skills: raw.skills.map(toSkill),
    services: raw.services.map(toService),
    faqs: raw.faqs,
  };
}

/**
 * Fetches all site content through Sanity Live, so pages are cached and get
 * revalidated automatically when content is published. Deduped per request.
 */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const { data } = await sanityFetch({
    query: SITE_CONTENT_QUERY,
    perspective: "published",
    stega: false,
  });
  return normalizeContent(data);
});

export async function getProjectBySlug(slug: string): Promise<{ project: Project; content: SiteContent } | null> {
  const content = await getSiteContent();
  const project = content.projects.find((item) => item.slug === slug);
  return project ? { project, content } : null;
}

export async function getServiceBySlug(slug: string): Promise<{ service: Service; content: SiteContent } | null> {
  const content = await getSiteContent();
  const service = content.services.find((item) => item.slug === slug);
  return service ? { service, content } : null;
}

export function currentExperience(content: SiteContent): Experience | undefined {
  return content.experiences.find((experience) => experience.isCurrentlyWorkingHere);
}

export function yearsOfExperience(content: SiteContent): number {
  const starts = content.experiences
    .map((experience) => experience.dateStarted)
    .filter((date): date is string => Boolean(date))
    .map((date) => new Date(`${date}T00:00:00Z`).getTime());
  if (!starts.length) return 0;
  return Math.max(1, Math.floor((Date.now() - Math.min(...starts)) / (365.25 * 24 * 3600 * 1000)));
}

/** Skills grouped by category, in the Studio's category order, without empty groups. */
export function groupSkills(skills: Skill[]): Array<{ category: SkillCategory; label: string; skills: Skill[] }> {
  return SKILL_CATEGORIES.map(({ value, title }) => ({
    category: value,
    label: title,
    skills: skills.filter((skill) => skill.category === value),
  })).filter((group) => group.skills.length > 0);
}
