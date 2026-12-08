import type { SiteContent } from "@/lib/content";
import { currentExperience, groupSkills, yearsOfExperience } from "@/lib/content";
import { excerpt } from "@/lib/utils";

import type { FaqChip } from "./types";

/**
 * Suggested questions for the chat. Answers are built from Sanity content and
 * shown instantly in the browser, without calling the model. FAQ documents
 * from Sanity take priority; generated ones fill the remaining slots.
 */
export function buildFaqChips(content: SiteContent, limit = 5): FaqChip[] {
  const fromSanity: FaqChip[] = content.faqs.map((faq) => ({
    id: faq._id,
    question: faq.question,
    answer: faq.answer,
  }));

  const generated = generatedFaqs(content);
  const seen = new Set(fromSanity.map((faq) => faq.question.toLowerCase()));
  return [...fromSanity, ...generated.filter((faq) => !seen.has(faq.question.toLowerCase()))].slice(0, limit);
}

function generatedFaqs(content: SiteContent): FaqChip[] {
  const { profile, services, projects, skills } = content;
  const firstName = profile.name.split(" ")[0] ?? profile.name;
  const chips: FaqChip[] = [];

  chips.push({
    id: "faq-services",
    question: "What services do you offer?",
    answer: [
      `${firstName} offers ${services.length} services:`,
      ...services.map((service) => `- **${service.title}**: ${service.summary}`),
      "",
      "Interested? Head to the [contact page](/contact) to start a conversation.",
    ].join("\n"),
  });

  const groups = groupSkills(skills);
  if (groups.length) {
    chips.push({
      id: "faq-stack",
      question: "What's your tech stack?",
      answer: [
        `The core stack, grouped by area:`,
        ...groups.map(
          (group) =>
            `- **${group.label}**: ${group.skills
              .slice(0, 6)
              .map((skill) => skill.title)
              .join(", ")}`,
        ),
      ].join("\n"),
    });
  }

  const current = currentExperience(content);
  const years = yearsOfExperience(content);
  if (current) {
    chips.push({
      id: "faq-now",
      question: "Where do you work now?",
      answer: [
        `${firstName} is currently **${current.jobTitle}** at **${current.company}**${
          years ? `, with ${years}+ years of professional experience overall` : ""
        }.`,
        ...(current.points ?? []).slice(0, 3).map((point) => `- ${point}`),
      ].join("\n"),
    });
  }

  const recent = projects.slice(0, 3);
  if (recent.length) {
    chips.push({
      id: "faq-projects",
      question: "What have you built recently?",
      answer: [
        "A few recent projects:",
        ...recent.map((project) => `- [${project.title}](/projects/${project.slug}): ${excerpt(project.summary, 140)}`),
        "",
        "See them all in the [work section](#work).",
      ].join("\n"),
    });
  }

  chips.push({
    id: "faq-hire",
    question: "How can I hire you?",
    answer: [
      profile.availableForWork === false
        ? `${firstName} isn't taking on new projects right now, but you can still get in touch.`
        : `${firstName} is available for new projects.`,
      "",
      "Share what you're building in the [contact page](/contact)" +
        (profile.email ? `, or email [${profile.email}](mailto:${profile.email}).` : "."),
    ].join("\n"),
  });

  return chips;
}
