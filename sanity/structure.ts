import type { StructureResolver } from "sanity/structure";

export const PAGE_INFO_ID = "6f75a3dd-26a8-481d-ac29-284f178bae43";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Portfolio")
    .items([
      S.listItem()
        .title("Profile")
        .id("pageInfo")
        .schemaType("pageInfo")
        .child(S.document().schemaType("pageInfo").documentId(PAGE_INFO_ID).title("Profile")),
      S.divider(),
      S.documentTypeListItem("service").title("Services"),
      S.documentTypeListItem("project").title("Projects"),
      S.documentTypeListItem("experience").title("Experience"),
      S.documentTypeListItem("skill").title("Skills"),
      S.documentTypeListItem("social").title("Socials"),
      S.divider(),
      S.documentTypeListItem("faq").title("Chat FAQs"),
    ]);
