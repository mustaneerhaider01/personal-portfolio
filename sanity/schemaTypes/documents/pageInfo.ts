import { UserIcon } from "@sanity/icons/User";
import { defineArrayMember, defineField, defineType } from "sanity";

import { altField } from "../objects/imageWithAlt";

export const pageInfoType = defineType({
  name: "pageInfo",
  title: "Profile",
  type: "document",
  icon: UserIcon,
  groups: [
    { name: "profile", title: "Profile", default: true },
    { name: "contact", title: "Contact" },
    { name: "media", title: "Media" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      group: "profile",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
      group: "profile",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      group: "profile",
      description: "Short hero statement. Wrap words in *asterisks* to show them in amber italics.",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "heroIntro",
      title: "Hero description",
      type: "text",
      rows: 3,
      group: "profile",
      description: "The paragraph under the headline.",
      validation: (rule) => rule.max(320),
    }),
    defineField({
      name: "backgroundInformation",
      title: "Background information",
      type: "text",
      rows: 6,
      group: "profile",
    }),
    defineField({
      name: "availableForWork",
      title: "Available for new work",
      type: "boolean",
      group: "profile",
      initialValue: true,
    }),
    defineField({
      name: "heroImage",
      title: "Hero image",
      type: "image",
      group: "media",
      options: { hotspot: true },
      fields: [altField],
    }),
    defineField({
      name: "avatar",
      title: "Chat avatar",
      type: "image",
      group: "media",
      description: 'Square headshot shown in the hero\'s "Ask my AI" button. Falls back to the hero image.',
      options: { hotspot: true },
      fields: [altField],
    }),
    defineField({
      name: "profilePic",
      title: "Profile picture",
      type: "image",
      group: "media",
      options: { hotspot: true },
      fields: [altField],
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      group: "contact",
      validation: (rule) => rule.email(),
    }),
    defineField({ name: "phoneNumber", title: "Phone number", type: "string", group: "contact" }),
    defineField({
      name: "location",
      title: "Public location",
      type: "string",
      group: "contact",
      description: 'City and country shown publicly, e.g. "Peshawar, Pakistan".',
    }),
    defineField({
      name: "address",
      title: "Address",
      type: "string",
      group: "contact",
      description:
        "Private. Never shown on the site, in structured data or to the AI assistant; only the public location is.",
    }),
    defineField({
      name: "socials",
      title: "Socials",
      type: "array",
      group: "contact",
      of: [defineArrayMember({ type: "reference", to: [{ type: "social" }] })],
    }),
    defineField({
      name: "deliveryProcess",
      title: "How we work",
      type: "array",
      group: "profile",
      description: "The delivery steps shown on every service page.",
      of: [
        defineArrayMember({
          type: "object",
          name: "processStep",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Text", type: "text", rows: 2, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "role", media: "profilePic" },
  },
});
