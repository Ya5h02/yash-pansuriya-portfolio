import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, ExternalLink } from "lucide-react";
import { ProjectSchematic } from "@/components/portfolio/project-schematic";
import { portfolioSeedData } from "@/lib/data/portfolio-seed";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return portfolioSeedData.projects
    .filter((project) => project.status === "published")
    .map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = portfolioSeedData.projects.find(
    (item) => item.slug === slug && item.status === "published",
  );

  if (!project) {
    return {
      title: "Project Not Found | Yash Pansuriya",
    };
  }

  return {
    title: `${project.title} | Yash Pansuriya`,
    description: project.shortSummary,
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = portfolioSeedData.projects.find(
    (item) => item.slug === slug && item.status === "published",
  );

  if (!project) {
    notFound();
  }

  const employer = portfolioSeedData.experiences.find(
    (exp) => exp.slug === project.employerSlug,
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Link
        href="/#projects"
        className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs text-slate-300 transition-colors hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to projects</span>
      </Link>

      <header className="mt-8 border-b border-white/10 pb-8">
        {employer ? (
          <p className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {employer.company} ({employer.role})
            </span>
          </p>
        ) : null}

        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
          {project.shortSummary}
        </p>

        {(project.liveUrl || project.repoUrl) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#060611] hover:bg-cyan-300"
              >
                <span>Visit live site</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#0b0d1e] px-4 py-2 text-sm font-medium text-slate-100 hover:border-cyan-400/50 hover:text-cyan-300"
              >
                <span>View repository</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        )}
      </header>

      <div className="mt-8">
        {project.media.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {project.media.map((item) => (
              <figure
                key={item.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0d1e]"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={item.publicUrl}
                    alt={item.altText}
                    fill
                    className="object-cover"
                  />
                </div>
                {item.caption ? (
                  <figcaption className="px-4 py-2.5 text-xs text-slate-400">
                    {item.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        ) : (
          <ProjectSchematic slug={project.slug} title={project.title} />
        )}
      </div>

      <div className="mt-10 space-y-10">
        <section aria-labelledby="user-need-heading">
          <h2
            id="user-need-heading"
            className="font-mono text-xs tracking-wider text-cyan-400 uppercase"
          >
            User Need &amp; Context
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            {project.userNeed}
          </p>
        </section>

        <section aria-labelledby="contribution-heading">
          <h2
            id="contribution-heading"
            className="font-mono text-xs tracking-wider text-cyan-400 uppercase"
          >
            My Responsibilities &amp; Contribution
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            {project.contribution}
          </p>
        </section>

        <section aria-labelledby="decisions-heading">
          <h2
            id="decisions-heading"
            className="font-mono text-xs tracking-wider text-cyan-400 uppercase"
          >
            Architecture &amp; Engineering Decisions
          </h2>
          <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-slate-300">
            {project.engineeringDecisions.map((decision, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                <span>{decision}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="outcomes-heading">
          <h2
            id="outcomes-heading"
            className="font-mono text-xs tracking-wider text-cyan-400 uppercase"
          >
            Supported Outcomes
          </h2>
          <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-slate-300">
            {project.outcomes.map((outcome, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stack-heading">
          <h2
            id="stack-heading"
            className="font-mono text-xs tracking-wider text-cyan-400 uppercase"
          >
            Technology Stack
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.technologyNames.map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-white/10 bg-[#0b0d1e] px-3 py-1.5 font-mono text-xs text-slate-200"
              >
                {tech}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
