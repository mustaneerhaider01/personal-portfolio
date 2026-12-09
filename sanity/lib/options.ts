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

/** The animated scene a project shows on its card and as its case-study hero (components/projects/). */
export const PROJECT_VISUALS = [
  { title: "Dashboard: boards, charts and records", value: "dashboard" },
  { title: "AI assistant: chat with tool calls", value: "agent" },
  { title: "Map: live data on a map", value: "map" },
  { title: "Mobile app: a phone screen", value: "mobile" },
  { title: "Builder: layers stacking up", value: "layers" },
  { title: "Learning: a lesson path", value: "lessons" },
  { title: "Media: rows of titles", value: "media" },
] as const;
