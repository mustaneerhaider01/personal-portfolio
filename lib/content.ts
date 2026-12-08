import "server-only";

import { cache } from "react";

import type { SITE_CONTENT_QUERY_RESULT } from "@/sanity.types";
import { sanityFetch } from "@/sanity/lib/live";
import { SITE_CONTENT_QUERY } from "@/sanity/lib/queries";

import { SERVICE_SLUGS, type Service, type ServiceIcon } from "./site";
import { slugify } from "./utils";

type Raw = SITE_CONTENT_QUERY_RESULT;
type RawProject = Raw["projects"][number];
type RawSkill = Raw["skills"][number];

export type SkillCategory = "ai" | "frontend" | "backend" | "mobile" | "data" | "tools";

export type Skill = RawSkill & { category: SkillCategory };
export type Project = Omit<RawProject, "slug" | "technologies"> & {
  slug: string;
  technologies: Skill[];
};
export type Experience = Omit<Raw["experiences"][number], "technologies"> & { technologies: Skill[] };
export type Profile = Omit<NonNullable<Raw["profile"]>, "deliveryProcess"> & {
  headline: string;
  heroIntro: string;
  deliveryProcess: Array<{ title: string; text: string }>;
};
export type Faq = Raw["faqs"][number];

export type SiteContent = {
  profile: Profile;
  socials: Raw["socials"];
  experiences: Experience[];
  projects: Project[];
  skills: Skill[];
  services: Service[];
  faqs: Faq[];
};

export const SKILL_CATEGORY_LABELS: Record<SkillCategory, string> = {
  ai: "AI & Agents",
  frontend: "Frontend",
  backend: "Backend",
  mobile: "Mobile",
  data: "Data",
  tools: "Cloud & Tools",
};

const CATEGORY_HINTS: Array<[RegExp, SkillCategory]> = [
  [/claude|openai|llm|langchain|mcp|rag|agent|\bai\b/i, "ai"],
  [/react native|expo|swift|kotlin|flutter/i, "mobile"],
  [/react|next|html|css|tailwind|javascript|typescript|vue|svelte/i, "frontend"],
  [/node|nest|express|graphql|stripe|firebase|supabase|sanity/i, "backend"],
  [/postgres|mongo|mysql|redis|drizzle|prisma|sequelize/i, "data"],
];

function inferCategory(skill: RawSkill): SkillCategory {
  const explicit = skill.category as SkillCategory | null | undefined;
  if (explicit && explicit in SKILL_CATEGORY_LABELS) return explicit;
  return CATEGORY_HINTS.find(([pattern]) => pattern.test(skill.title))?.[1] ?? "tools";
}

const toSkill = (skill: RawSkill): Skill => ({ ...skill, category: inferCategory(skill) });

function withUniqueSlugs(projects: RawProject[]): Project[] {
  const seen = new Set<string>();
  return projects.map((project) => {
    const base = project.slug || slugify(project.title) || project._id;
    let slug = base;
    for (let i = 2; seen.has(slug); i++) slug = `${base}-${i}`;
    seen.add(slug);
    return { ...project, slug, technologies: (project.technologies ?? []).map(toSkill) };
  });
}

const SERVICE_ICONS: readonly ServiceIcon[] = ["apps", "agent", "rag", "llm"];

function toServiceIcon(icon: string | null | undefined, index: number): ServiceIcon {
  return SERVICE_ICONS.find((value) => value === icon) ?? SERVICE_ICONS[index % SERVICE_ICONS.length] ?? "apps";
}

export function normalizeContent(raw: Raw): SiteContent {
  if (!raw.profile) {
    throw new Error("Sanity has no pageInfo document. Create the Profile in /studio.");
  }
  const seenSlugs = new Set<string>();
  const services: Service[] = raw.services.map((service, index) => {
    const icon = toServiceIcon(service.icon, index);
    let slug = SERVICE_SLUGS[icon];
    for (let i = 2; seenSlugs.has(slug); i++) slug = `${SERVICE_SLUGS[icon]}-${i}`;
    seenSlugs.add(slug);
    return {
      _id: service._id,
      slug,
      icon,
      title: service.title,
      summary: service.summary,
      deliverables: service.deliverables ?? [],
      shortTitle: service.shortTitle || service.title,
      headline: service.headline || service.title,
      intro: service.intro ?? "",
      projectNoun: service.projectNoun || service.title,
      outcomes: service.outcomes ?? [],
      scope: service.scope ?? [],
      useCases: service.useCases ?? [],
      stack: service.stack ?? [],
      faqs: service.faqs ?? [],
      keywords: service.keywords ?? [],
    };
  });

  return {
    profile: {
      ...raw.profile,
      headline: raw.profile.headline ?? "",
      heroIntro: raw.profile.heroIntro ?? "",
      deliveryProcess: raw.profile.deliveryProcess ?? [],
    },
    socials: raw.socials,
    experiences: raw.experiences.map((experience) => ({
      ...experience,
      technologies: (experience.technologies ?? []).map(toSkill),
    })),
    projects: withUniqueSlugs(raw.projects),
    skills: raw.skills.map(toSkill),
    services,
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

export function groupSkills(skills: Skill[]): Array<{ category: SkillCategory; label: string; skills: Skill[] }> {
  const order: SkillCategory[] = ["ai", "frontend", "backend", "mobile", "data", "tools"];
  return order
    .map((category) => ({
      category,
      label: SKILL_CATEGORY_LABELS[category],
      skills: skills.filter((skill) => skill.category === category),
    }))
    .filter((group) => group.skills.length > 0);
}
