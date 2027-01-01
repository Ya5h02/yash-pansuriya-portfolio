import Link from "next/link";
import { ArrowUpRight, Briefcase } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/portfolio/section-heading";
import type { Experience, Project } from "@/lib/schemas/portfolio";

interface ExperienceSectionProps {
  experiences: Experience[];
  projects: Project[];
}

export function ExperienceSection({ experiences, projects }: ExperienceSectionProps) {
  const publishedExperiences = experiences
    .filter((exp) => exp.isPublished)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const publishedProjects = projects
    .filter((project) => project.status === "published")
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section id="experience" className="border-t border-white/10 py-20 lg:py-24">
      <Reveal>
        <SectionHeading
          eyebrow="03 / Experience"
          title="Career timeline"
          description="Roles, technical contributions, and the production platforms delivered at each company."
        />

        <div className="relative mx-auto mt-12 max-w-4xl space-y-10 pl-8 before:absolute before:top-7 before:bottom-7 before:left-[7.5px] before:w-px before:bg-gradient-to-b before:from-cyan-400/70 before:via-violet-400/45 before:to-transparent sm:pl-10">
          {publishedExperiences.map((experience) => {
            const roleProjects = publishedProjects.filter(
              (project) => project.employerSlug === experience.slug,
            );
            const dateRange = `${experience.startDate} to ${
              experience.isCurrent || !experience.endDate ? "Present" : experience.endDate
            }`;

            return (
              <article
                key={experience.slug}
                className="relative rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-6 transition-colors duration-300 hover:border-cyan-400/35"
              >
                {/* Corner bracket ticks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-3 w-3 rounded-tl-xl border-t-2 border-l-2 border-cyan-400/60"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 rounded-br-xl border-r-2 border-b-2 border-violet-400/60"
                />

                {/* Timeline dot */}
                <span
                  aria-hidden="true"
                  className={`absolute top-7 -left-8 flex h-4 w-4 items-center justify-center rounded-full border sm:-left-10 ${
                    experience.isCurrent
                      ? "border-cyan-400 bg-cyan-400/20"
                      : "border-violet-400/70 bg-[#0b0d1e]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      experience.isCurrent ? "bg-cyan-300" : "bg-violet-300"
                    }`}
                  />
                </span>

                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      {experience.role}
                    </h3>
                    <p className="mt-1 flex items-center gap-2 text-sm font-medium text-cyan-300">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{experience.company}</span>
                    </p>
                  </div>

                  <span className="rounded-full border border-white/10 bg-[#060611] px-3 py-1 font-mono text-xs text-slate-300">
                    {dateRange}
                  </span>
                </div>

                {experience.summary ? (
                  <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
                    {experience.summary}
                  </p>
                ) : null}

                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-400">
                  {experience.contributions.map((item, index) => (
                    <li
                      key={index}
                      className="group flex items-start gap-2.5 transition-colors hover:text-slate-200"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80 transition-transform duration-200 group-hover:scale-150" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {roleProjects.length > 0 ? (
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                    <span className="font-mono text-xs text-slate-500">Projects:</span>
                    {roleProjects.map((project) => (
                      <Link
                        key={project.slug}
                        href={`/projects/${project.slug}`}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-white/10 bg-[#060611] px-2.5 py-1 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
                      >
                        <span>{project.title}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
