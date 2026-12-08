import { at, defineMigration, setIfMissing } from "sanity/migrate";

import { slugify } from "../../lib/utils";

/**
 * Gives every project a stored slug (only where one is missing), matching the
 * URL the site already derives from the title.
 *
 *   npx sanity migration run add-project-slugs            # dry run
 *   npx sanity migration run add-project-slugs --no-dry-run
 */
export default defineMigration({
  title: "Add slugs to projects that don't have one",
  documentTypes: ["project"],
  filter: "!defined(slug.current) && defined(title)",
  migrate: {
    document(doc) {
      const title = typeof doc.title === "string" ? doc.title : "";
      const current = slugify(title);
      if (!current) return [];
      return at("slug", setIfMissing({ _type: "slug", current }));
    },
  },
});
