import { currentExperience, getSiteContent, groupSkills } from "@/lib/content";
import { siteDescription } from "@/lib/seo";
import { CALENDLY_URL, SITE_URL } from "@/lib/site";
import { excerpt, formatMonthYear, withArticle } from "@/lib/utils";

export const dynamic = "force-static";

/** llms.txt (https://llmstxt.org): a Markdown summary of the site for AI answer engines. */
export async function GET() {
  const content = await getSiteContent();
  const { profile, services, projects, experiences, socials } = content;
  const current = currentExperience(content);

  const lines = [
    `# ${profile.name}`,
    "",
    `> ${siteDescription(content)}`,
    "",
    [
      `${profile.name} is ${withArticle(profile.role)}${current ? `, currently ${current.jobTitle} at ${current.company}` : ""}.`,
      profile.location ? `Based in ${profile.location}.` : "",
      profile.availableForWork === false ? "Not currently taking new projects." : "Available for new projects.",
    ]
      .filter(Boolean)
      .join(" "),
    "",
    "## Services",
    "",
    ...services.map((service) => `- [${service.title}](${SITE_URL}/services/${service.slug}): ${service.summary}`),
    "",
    "## Projects",
    "",
    ...projects.map(
      (project) => `- [${project.title}](${SITE_URL}/projects/${project.slug}): ${excerpt(project.summary, 200)}`,
    ),
    "",
    "## Experience",
    "",
    ...experiences.map(
      (experience) =>
        `- ${experience.jobTitle} at ${experience.company} (${formatMonthYear(experience.dateStarted) ?? "?"} to ${
          experience.isCurrentlyWorkingHere ? "present" : (formatMonthYear(experience.dateEnded) ?? "?")
        })`,
    ),
    "",
    "## Skills",
    "",
    ...groupSkills(content.skills).map(
      (group) => `- ${group.label}: ${group.skills.map((skill) => skill.title).join(", ")}`,
    ),
    "",
    "## Contact",
    "",
    `- [Book a free 30-minute discovery call](${CALENDLY_URL})`,
    `- [Contact form](${SITE_URL}/contact)`,
    ...(profile.email ? [`- Email: ${profile.email}`] : []),
    ...socials.map((social) => `- [${social.title}](${social.url})`),
    "",
    "## Optional",
    "",
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}
