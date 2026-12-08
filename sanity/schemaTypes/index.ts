import type { SchemaTypeDefinition } from "sanity";

import { experienceType } from "./documents/experience";
import { faqType } from "./documents/faq";
import { pageInfoType } from "./documents/pageInfo";
import { projectType } from "./documents/project";
import { serviceType } from "./documents/service";
import { skillType } from "./documents/skill";
import { socialType } from "./documents/social";

export const schemaTypes: SchemaTypeDefinition[] = [
  pageInfoType,
  experienceType,
  projectType,
  serviceType,
  skillType,
  socialType,
  faqType,
];

/** Document types that should only ever have one document. */
export const SINGLETON_TYPES = new Set(["pageInfo"]);
