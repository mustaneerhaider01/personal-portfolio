import { CaseIcon } from "@sanity/icons/Case";
import { defineArrayMember, defineField, defineType } from "sanity";

import { altField } from "../objects/imageWithAlt";

export const experienceType = defineType({
  name: "experience",
  title: "Experience",
  type: "document",
  icon: CaseIcon,
  fields: [
    defineField({
      name: "jobTitle",
      title: "Job title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "company",
      title: "Company",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "companyImage",
      title: "Company logo",
      type: "image",
      options: { hotspot: true },
      fields: [altField],
    }),
    defineField({
      name: "dateStarted",
      title: "Date started",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "isCurrentlyWorkingHere",
      title: "Currently working here?",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "dateEnded",
      title: "Date ended",
      type: "date",
      hidden: ({ document }) => Boolean(document?.isCurrentlyWorkingHere),
    }),
    defineField({
      name: "technologies",
      title: "Technologies",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "skill" }] })],
    }),
    defineField({
      name: "points",
      title: "Highlights",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
  ],
  orderings: [
    {
      title: "Start date, newest first",
      name: "dateStartedDesc",
      by: [{ field: "dateStarted", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "jobTitle",
      company: "company",
      current: "isCurrentlyWorkingHere",
      media: "companyImage",
    },
    prepare({ title, company, current, media }) {
      return {
        title,
        subtitle: [company, current ? "Current" : null].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
