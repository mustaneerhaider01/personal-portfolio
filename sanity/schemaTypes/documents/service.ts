import { RocketIcon } from "@sanity/icons/Rocket";
import { defineArrayMember, defineField, defineType } from "sanity";

import { apiVersion } from "../../env";
import { SERVICE_ICONS } from "../../lib/options";

export const serviceType = defineType({
  name: "service",
  title: "Service",
  type: "document",
  icon: RocketIcon,
  groups: [
    { name: "card", title: "Home card", default: true },
    { name: "page", title: "Service page" },
  ],
  fields: [
    defineField({
      name: "title",
      group: "card",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      group: "card",
      title: "Summary",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().max(280),
    }),
    defineField({
      name: "deliverables",
      group: "card",
      title: "What you get",
      description: 'Short list shown in the "What\'s included" panel on the service page.',
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: "icon",
      group: "card",
      title: "Icon",
      type: "string",
      description: "Also sets the page URL and the hero deck card, so each service needs its own.",
      options: { list: [...SERVICE_ICONS], layout: "radio" },
      validation: (rule) =>
        rule.required().custom(async (icon, context) => {
          if (!icon) return true;
          const id = context.document?._id.replace(/^drafts\./, "") ?? "";
          const taken = await context
            .getClient({ apiVersion })
            .fetch<number>('count(*[_type == "service" && icon == $icon && !(_id in [$id, "drafts." + $id])])', {
              icon,
              id,
            });
          return taken === 0 || "Another service already uses this icon.";
        }),
    }),
    defineField({
      name: "order",
      group: "card",
      title: "Order",
      type: "number",
      initialValue: 0,
    }),
    defineField({
      name: "shortTitle",
      title: "Short title",
      type: "string",
      group: "page",
      description: 'Used in breadcrumbs, the footer, search and the contact form, e.g. "AI Agents".',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "headline",
      title: "Page headline",
      type: "string",
      group: "page",
      description: "The H1 on the service page. Also its browser and search title.",
      validation: (rule) => rule.required().max(90),
    }),
    defineField({
      name: "intro",
      title: "Page intro",
      type: "text",
      rows: 4,
      group: "page",
      description: "The paragraph under the headline. Keep it to 4 or 5 lines (about 300 characters).",
      validation: (rule) => rule.required().max(340),
    }),
    defineField({
      name: "projectNoun",
      title: "Project noun",
      type: "string",
      group: "page",
      description: 'Completes "Let\'s scope your ___ project." at the bottom of the page, e.g. "AI agent".',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "outcomes",
      title: "Outcomes",
      type: "array",
      group: "page",
      of: [
        defineArrayMember({
          type: "object",
          name: "outcome",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Text", type: "text", rows: 2, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "scope",
      title: "Scope (deliverables)",
      type: "array",
      group: "page",
      description: 'The "Scope, made concrete" list.',
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "useCases",
      title: "Use cases",
      type: "array",
      group: "page",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "stack",
      title: "Technology",
      type: "array",
      group: "page",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      group: "page",
      of: [
        defineArrayMember({
          type: "object",
          name: "serviceFaq",
          fields: [
            defineField({ name: "question", title: "Question", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
    defineField({
      name: "keywords",
      title: "Search keywords",
      type: "array",
      group: "page",
      description: "Extra words people might type into the site search.",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
  ],
  orderings: [{ title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "summary" } },
});
