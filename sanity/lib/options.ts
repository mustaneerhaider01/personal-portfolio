/**
 * Option lists shared by the Studio schemas and the site. Kept free of `sanity`
 * imports so the site can use them without pulling in Studio code.
 */

export const SKILL_CATEGORIES = [
  { title: "AI & Agents", value: "ai" },
  { title: "Frontend", value: "frontend" },
  { title: "Backend", value: "backend" },
  { title: "Mobile", value: "mobile" },
  { title: "Data", value: "data" },
  { title: "Cloud & Tools", value: "tools" },
] as const;

export const SERVICE_ICONS = [
  { title: "Web & mobile apps", value: "apps" },
  { title: "AI agents", value: "agent" },
  { title: "RAG applications", value: "rag" },
  { title: "LLM integrations", value: "llm" },
] as const;
