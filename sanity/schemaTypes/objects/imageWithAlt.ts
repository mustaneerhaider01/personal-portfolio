import { defineField } from "sanity";

/** Shared alt-text sub-field for image fields. Optional, so existing images stay valid. */
export const altField = defineField({
  name: "alt",
  title: "Alternative text",
  type: "string",
  description: "Describes the image for screen readers and search engines.",
});
