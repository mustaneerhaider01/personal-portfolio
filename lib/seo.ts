import type { Project, SiteContent } from "./content";
import { currentExperience } from "./content";
import type { Service } from "./site";
import { CALENDLY_URL, SITE_URL } from "./site";
import { excerpt } from "./utils";

export const PERSON_ID = `${SITE_URL}/#person`;
export const SERVICE_ID = `${SITE_URL}/#service`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const projectUrl = (slug: string) => `${SITE_URL}/projects/${slug}`;

function imageUrl(image: { asset?: { url?: string | null } | null } | null | undefined, width = 1200) {
  const url = image?.asset?.url;
  return url ? `${url}?w=${width}&auto=format` : undefined;
}

export function siteDescription(content: SiteContent): string {
  const { profile } = content;
  return excerpt(
    `${profile.name} is ${/^[aeiou]/i.test(profile.role) ? "an" : "a"} ${profile.role} building full-stack web & mobile apps, AI agents and RAG applications for businesses.`,
    160,
  );
}

export function personJsonLd(content: SiteContent) {
  const { profile, socials, skills } = content;
  const current = currentExperience(content);
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    jobTitle: profile.role,
    description: profile.backgroundInformation ? excerpt(profile.backgroundInformation, 300) : siteDescription(content),
    url: SITE_URL,
    image: imageUrl(profile.profilePic ?? profile.heroImage, 800),
    email: profile.email ? `mailto:${profile.email}` : undefined,
    sameAs: socials.map((social) => social.url).filter(Boolean),
    knowsAbout: skills.map((skill) => skill.title),
    ...(profile.location ? { homeLocation: { "@type": "Place", name: profile.location } } : {}),
    ...(current ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
  };
}

export function professionalServiceJsonLd(content: SiteContent) {
  const { profile, services } = content;
  return {
    "@type": "ProfessionalService",
    "@id": SERVICE_ID,
    name: `${profile.name}, ${profile.role}`,
    description: siteDescription(content),
    url: SITE_URL,
    image: imageUrl(profile.profilePic ?? profile.heroImage, 800),
    email: profile.email ?? undefined,
    founder: { "@id": PERSON_ID },
    provider: { "@id": PERSON_ID },
    areaServed: "Worldwide",
    potentialAction: {
      "@type": "ReserveAction",
      name: "Book a free discovery call",
      target: { "@type": "EntryPoint", urlTemplate: CALENDLY_URL },
    },
    ...(profile.location ? { address: { "@type": "PostalAddress", addressLocality: profile.location } } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.summary,
          provider: { "@id": PERSON_ID },
        },
      })),
    },
  };
}

export function creativeWorkJsonLd(project: Project) {
  return {
    "@type": "CreativeWork",
    "@id": `${projectUrl(project.slug)}#work`,
    name: project.title,
    headline: project.title,
    description: excerpt(project.summary, 300),
    url: projectUrl(project.slug),
    image: imageUrl(project.image),
    creator: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID },
    dateCreated: project._createdAt,
    dateModified: project._updatedAt,
    keywords: project.technologies.map((skill) => skill.title).join(", ") || undefined,
    ...(project.linkToBuild ? { sameAs: project.linkToBuild } : {}),
  };
}

export function homeJsonLd(content: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: content.profile.name,
        description: siteDescription(content),
        publisher: { "@id": PERSON_ID },
        inLanguage: "en",
      },
      personJsonLd(content),
      professionalServiceJsonLd(content),
      ...content.projects.map(creativeWorkJsonLd),
    ],
  };
}

export function projectJsonLd(content: SiteContent, project: Project) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      creativeWorkJsonLd(project),
      personJsonLd(content),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/#work` },
          { "@type": "ListItem", position: 3, name: project.title, item: projectUrl(project.slug) },
        ],
      },
    ],
  };
}

export const serviceUrl = (slug: string) => `${SITE_URL}/services/${slug}`;

export function serviceJsonLd(content: SiteContent, service: Service) {
  const url = serviceUrl(service.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: service.headline,
        serviceType: service.shortTitle,
        description: `${service.summary} ${service.intro}`,
        url,
        provider: { "@id": PERSON_ID },
        areaServed: "Worldwide",
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${service.shortTitle} deliverables`,
          itemListElement: service.scope.map((item) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item },
          })),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: service.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
      personJsonLd(content),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/#services` },
          { "@type": "ListItem", position: 3, name: service.shortTitle, item: url },
        ],
      },
    ],
  };
}

export function contactJsonLd(content: SiteContent) {
  const url = `${SITE_URL}/contact`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${url}#page`,
        url,
        name: `Contact ${content.profile.name}`,
        about: { "@id": PERSON_ID },
        potentialAction: {
          "@type": "ReserveAction",
          name: "Book a free discovery call",
          target: { "@type": "EntryPoint", urlTemplate: CALENDLY_URL },
        },
      },
      personJsonLd(content),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Contact", item: url },
        ],
      },
    ],
  };
}
