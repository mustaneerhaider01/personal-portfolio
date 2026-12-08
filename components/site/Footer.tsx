import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { LocalTime } from "@/components/contact/LocalTime";
import type { SiteContent } from "@/lib/content";
import { CV_PATH, cvFileName } from "@/lib/site";

import { SocialIcon } from "./SocialIcon";

const linkClass = "text-mist transition-colors hover:text-paper";
const headingClass = "mb-6 font-mono text-[0.68rem] tracking-[0.22em] text-dim uppercase";

/** How many projects the "Selected work" column lists. */
const WORK_LIMIT = 5;

export function Footer({ content }: { content: SiteContent }) {
  const { profile, socials, services, projects } = content;
  const year = new Date().getFullYear();
  const available = profile.availableForWork !== false;
  const city = profile.location?.split(",")[0]?.trim();
  const work = projects.filter((project) => project.slug).slice(0, WORK_LIMIT);

  return (
    <footer className="relative overflow-hidden border-t border-divider">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-14 pt-16 pb-14 @4xl:grid-cols-3 @4xl:pt-20 @6xl:grid-cols-[1.35fr_1fr_1fr_0.8fr] @6xl:gap-10">
        {/* Brand, status and socials. */}
        <div className="col-span-2 flex flex-col items-start @4xl:col-span-3 @6xl:col-span-1">
          <Link href="/" className="font-display text-[1.9rem] leading-none font-semibold tracking-[-0.03em]">
            {profile.name}
            <span className="text-ember">.</span>
          </Link>
          <p className="mt-5 max-w-sm leading-relaxed text-mist">
            {profile.role}. Web and mobile apps, AI agents and RAG systems, built to run in production.
          </p>

          <p className="mt-7 flex items-center gap-2.5 text-paper/90">
            <span
              aria-hidden
              className={`size-[7px] rounded-full ${available ? "animate-soft-pulse bg-ember motion-reduce:animate-none" : "bg-dim"}`}
            />
            {available ? "Available for new projects" : "Booked for now"}
          </p>
          <p className="mt-2.5 font-mono text-[0.68rem] leading-relaxed tracking-[0.16em] text-dim uppercase">
            <LocalTime place={city} /> · Replies within a day
          </p>

          {socials.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-3">
              {socials.map((social) => (
                <li key={social._id}>
                  <a
                    href={social.url ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.title}
                    title={social.title}
                    className="grid size-11 place-items-center rounded-full border border-line-strong text-mist transition-colors hover:border-ember/60 hover:text-ember"
                  >
                    <SocialIcon title={social.title} className="size-[1.05rem]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Services">
          <p className={headingClass}>Services</p>
          <ul className="flex flex-col gap-4">
            {services.map((service) => (
              <li key={service._id}>
                <Link href={`/services/${service.slug}`} className={linkClass}>
                  {service.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Selected work">
          <p className={headingClass}>Selected work</p>
          <ul className="flex flex-col gap-4">
            {work.map((project) => (
              <li key={project._id}>
                <Link href={`/projects/${project.slug}`} className={linkClass}>
                  {project.title}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/#work"
                className="group inline-flex items-center gap-1.5 text-ember transition-colors hover:text-paper"
              >
                All projects
                <ArrowUpRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="More">
          <p className={headingClass}>More</p>
          <ul className="flex flex-col gap-4">
            <li>
              <Link href="/#about" className={linkClass}>
                About
              </Link>
            </li>
            <li>
              <Link href="/#experience" className={linkClass}>
                Experience
              </Link>
            </li>
            <li>
              <Link href="/contact" className={linkClass}>
                Contact
              </Link>
            </li>
            <li>
              <a href={CV_PATH} download={cvFileName(profile.name)} className={linkClass} data-testid="footer-cv">
                Download CV
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-divider">
        <div className="container-page flex flex-col gap-3 py-7 text-sm text-dim @4xl:flex-row @4xl:items-center @4xl:justify-between">
          <p>
            © {year} {profile.name}. {profile.role} · Apps · AI agents · RAG.
          </p>
          <div className="flex items-center gap-5">
            {profile.location && <p>{profile.location}</p>}
            <a href="#" className="group inline-flex items-center gap-1.5 transition-colors hover:text-paper">
              Back to top
              <ArrowUp
                aria-hidden
                className="size-3.5 transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
