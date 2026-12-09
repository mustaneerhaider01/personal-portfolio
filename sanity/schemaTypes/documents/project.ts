import { ProjectsIcon } from "@sanity/icons/Projects";
import { defineArrayMember, defineField, defineType } from "sanity";

import { PROJECT_VISUALS } from "../../lib/options";
import { altField } from "../objects/imageWithAlt";

export const projectType = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: ProjectsIcon,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description: 'URL of the project page. Use "Generate" to create it from the title.',
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "visual",
      title: "Visual",
      type: "string",
      description:
        "The animated scene on the project's card and at the top of its case study. Leave empty to pick one from the title and summary.",
      options: { list: [...PROJECT_VISUALS], layout: "radio" },
    }),
    defineField({
      name: "image",
      title: "Screenshot",
      type: "image",
      description: "Not shown on the site. Used for link previews (Open Graph) and search engines.",
      options: { hotspot: true },
      fields: [altField],
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 6,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "technologies",
      title: "Technologies",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "skill" }] })],
    }),
    defineField({
      name: "linkToBuild",
      title: "Live or repository link",
      type: "url",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "linkToBuild", media: "image" },
  },
});
