import { defineQuery } from "next-sanity";

const imageProjection = /* groq */ `{
  ...,
  asset->{ _id, url, metadata { lqip, dimensions { width, height, aspectRatio } } }
}`;

const skillProjection = /* groq */ `{ _id, title, category, progress, "image": image${imageProjection} }`;

const projectProjection = /* groq */ `{
  _id,
  _createdAt,
  _updatedAt,
  title,
  "slug": slug.current,
  summary,
  linkToBuild,
  "image": image${imageProjection},
  "technologies": technologies[]->${skillProjection}
}`;

/** Everything the home page, chat and SEO routes need, in one round trip. */
export const SITE_CONTENT_QUERY = defineQuery(`{
  "profile": *[_type == "pageInfo"][0]{
    _id,
    _updatedAt,
    name,
    role,
    headline,
    heroIntro,
    deliveryProcess[]{ title, text },
    backgroundInformation,
    availableForWork,
    email,
    phoneNumber,
    location,
    address,
    "heroImage": heroImage${imageProjection},
    "avatar": avatar${imageProjection},
    "profilePic": profilePic${imageProjection}
  },
  "socials": *[_type == "social" && defined(url)] | order(title asc){ _id, title, url },
  "experiences": *[_type == "experience"] | order(coalesce(isCurrentlyWorkingHere, false) desc, dateStarted desc){
    _id,
    jobTitle,
    company,
    dateStarted,
    dateEnded,
    isCurrentlyWorkingHere,
    points,
    "companyImage": companyImage${imageProjection},
    "technologies": technologies[]->${skillProjection}
  },
  "projects": *[_type == "project"] | order(_createdAt desc)${projectProjection},
  "skills": *[_type == "skill"] | order(progress desc, title asc)${skillProjection},
  "services": *[_type == "service"] | order(order asc, _createdAt asc){
    _id, title, summary, deliverables, icon, shortTitle, headline, intro, projectNoun,
    outcomes[]{ title, text }, scope, useCases, stack, faqs[]{ question, answer }, keywords
  },
  "faqs": *[_type == "faq" && defined(answer)] | order(order asc, _createdAt asc){ _id, question, answer }
}`);
