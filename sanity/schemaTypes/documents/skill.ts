import { BoltIcon } from "@sanity/icons/Bolt";
import { defineField, defineType } from "sanity";

export const SKILL_CATEGORIES = [
  { title: "AI & Agents", value: "ai" },
  { title: "Frontend", value: "frontend" },
  { title: "Backend", value: "backend" },
  { title: "Mobile", value: "mobile" },
  { title: "Data", value: "data" },
  { title: "Cloud & Tools", value: "tools" },
] as const;

export const skillType = defineType({
  name: "skill",
  title: "Skill",
  type: "document",
  icon: BoltIcon,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      description: "Groups the skill on the site. Inferred from the title when empty.",
      options: { list: [...SKILL_CATEGORIES], layout: "radio" },
    }),
    defineField({
      name: "image",
      title: "Logo",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "progress",
      title: "Proficiency",
      type: "number",
      description: "Proficiency from 0 to 100.",
      validation: (rule) => rule.required().min(0).max(100),
    }),
  ],
  orderings: [{ title: "Proficiency", name: "progressDesc", by: [{ field: "progress", direction: "desc" }] }],
  preview: {
    select: { title: "title", progress: "progress", media: "image" },
    prepare({ title, progress, media }) {
      return { title, subtitle: typeof progress === "number" ? `${progress}%` : undefined, media };
    },
  },
});
