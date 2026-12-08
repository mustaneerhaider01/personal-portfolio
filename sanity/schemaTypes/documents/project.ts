import { ProjectsIcon } from "@sanity/icons/Projects";
import { defineArrayMember, defineField, defineType } from "sanity";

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
      name: "image",
      title: "Image",
      type: "image",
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
