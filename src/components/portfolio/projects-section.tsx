"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ProjectSchematic } from "@/components/portfolio/project-schematic";
import { SectionHeading } from "@/components/portfolio/section-heading";
import type { Experience, Project } from "@/lib/schemas/portfolio";

interface ProjectsSectionProps {
  projects: Project[];
  experiences: Experience[];
}

export function ProjectsSection({ projects, experiences }: ProjectsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [filterMode, setFilterMode] = useState<string>("all");
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const employerNameBySlug = useMemo(
    () => new Map(experiences.map((exp) => [exp.slug, exp.company])),
    [experiences],
  );

  const sortedProjects = useMemo(() => {
    return projects
      .filter((project) => project.status === "published")
      .sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        if (a.featuredOrder !== null && b.featuredOrder !== null) {
          return a.featuredOrder - b.featuredOrder;
        }
        return a.displayOrder - b.displayOrder;
      });
  }, [projects]);

  const featuredProjects = useMemo(
    () => sortedProjects.filter((project) => project.isFeatured),
    [sortedProjects],
  );

  useEffect(() => {
    if (prefersReducedMotion || isPaused || featuredProjects.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % featuredProjects.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [featuredProjects.length, isPaused, prefersReducedMotion]);

  const filteredProjects = useMemo(() => {
    if (filterMode === "all") return sortedProjects;
    if (filterMode === "featured") {
      return sortedProjects.filter((project) => project.isFeatured);
    }
    return sortedProjects.filter((project) => project.employerSlug === filterMode);
  }, [sortedProjects, filterMode]);

  const currentFeatured = featuredProjects[activeSlide] ?? featuredProjects[0];

  const handlePrevSlide = () => {
    if (featuredProjects.length === 0) return;
    setActiveSlide(
      (prev) => (prev - 1 + featuredProjects.length) % featuredProjects.length,
    );
  };

  const handleNextSlide = () => {
    if (featuredProjects.length === 0) return;
    setActiveSlide((prev) => (prev + 1) % featuredProjects.length);
  };

  return (
    <section id="projects" className="border-t border-white/10 py-20 lg:py-24">
      <Reveal>
        <SectionHeading
          eyebrow="05 / Projects"
          title="Selected engineering work"
          description="Six production platforms spanning real-time event systems, industrial AI agents, Shopify commerce, and cross-platform mobile apps."
        />

        {/* Featured 2-Column Interactive Carousel */}
        {currentFeatured ? (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
            className="relative mt-12 rounded-xl border border-white/10 bg-[#0b0d1e]/90 p-5 sm:p-7"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-3 w-3 rounded-tl-xl border-t-2 border-l-2 border-cyan-400/60"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 rounded-br-xl border-r-2 border-b-2 border-violet-400/60"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                <span>FEATURED SPOTLIGHT</span>
              </div>
              <span className="font-mono text-xs text-slate-400">
                PROJECT {activeSlide + 1} / {featuredProjects.length}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentFeatured.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, x: -12 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="mt-6 grid items-center gap-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-6">
                  {currentFeatured.media[0] ? (
                    <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-white/10">
                      <Image
                        src={currentFeatured.media[0].publicUrl}
                        alt={currentFeatured.media[0].altText}
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  ) : (
                    <ProjectSchematic
                      slug={currentFeatured.slug}
                      title={currentFeatured.title}
                    />
                  )}
                </div>

                <div className="lg:col-span-6">
                  <p className="font-mono text-xs text-slate-400">
                    {employerNameBySlug.get(currentFeatured.employerSlug)}
                  </p>
                  <h3 className="font-display mt-1.5 text-2xl font-semibold text-white">
                    {currentFeatured.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {currentFeatured.shortSummary}
                  </p>

                  <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {currentFeatured.outcomes.slice(0, 2).map((outcome, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {currentFeatured.technologyNames.map((tech) => (
                      <li
                        key={tech}
                        className="rounded border border-white/10 bg-[#060611] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6">
                    <Link
                      href={`/projects/${currentFeatured.slug}`}
                      className="cyber-chamfer inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-cyan-400/40 bg-gradient-to-r from-cyan-400/15 to-violet-500/20 px-5 py-2.5 font-mono text-xs font-semibold tracking-wider text-cyan-200 uppercase transition-all hover:border-cyan-300 hover:from-cyan-400/25 hover:to-violet-500/30"
                    >
                      <span>View Project</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {featuredProjects.length > 1 ? (
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Previous featured project"
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-white/10 bg-[#060611] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div
                  role="tablist"
                  aria-label="Featured project slides"
                  className="flex items-center gap-2"
                >
                  {featuredProjects.map((project, index) => {
                    const isSelected = index === activeSlide;
                    return (
                      <button
                        key={project.slug}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-label={`Show ${project.title}`}
                        onClick={() => setActiveSlide(index)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          isSelected
                            ? "w-8 bg-cyan-400"
                            : "w-2 bg-slate-600 hover:bg-slate-400"
                        }`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Next featured project"
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-white/10 bg-[#060611] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Filterable All-Projects Directory */}
        <div
          role="tablist"
          aria-label="Filter all projects"
          className="mt-12 flex flex-wrap justify-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === "all"}
            onClick={() => setFilterMode("all")}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-colors ${
              filterMode === "all"
                ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                : "border-white/10 bg-[#0b0d1e] text-slate-300 hover:border-white/25 hover:text-white"
            }`}
          >
            All ({sortedProjects.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={filterMode === "featured"}
            onClick={() => setFilterMode("featured")}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-colors ${
              filterMode === "featured"
                ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                : "border-white/10 bg-[#0b0d1e] text-slate-300 hover:border-white/25 hover:text-white"
            }`}
          >
            Featured
          </button>

          {experiences
            .filter((exp) => exp.isPublished)
            .map((exp) => (
              <button
                key={exp.slug}
                type="button"
                role="tab"
                aria-selected={filterMode === exp.slug}
                onClick={() => setFilterMode(exp.slug)}
                className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  filterMode === exp.slug
                    ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                    : "border-white/10 bg-[#0b0d1e] text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {exp.company}
              </button>
            ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {filteredProjects.map((project) => {
            const coverMedia =
              project.media.find((item) => item.isCover) ?? project.media[0];
            const employerName = employerNameBySlug.get(project.employerSlug);

            return (
              <article
                key={project.slug}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/35 sm:p-6"
              >
                <div>
                  {coverMedia ? (
                    <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-white/10">
                      <Image
                        src={coverMedia.publicUrl}
                        alt={coverMedia.altText}
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  ) : (
                    <ProjectSchematic slug={project.slug} title={project.title} />
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                    {employerName ? (
                      <span className="font-mono text-xs text-slate-400">
                        {employerName}
                      </span>
                    ) : null}

                    {project.isFeatured ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                        <Star className="h-3 w-3" aria-hidden="true" />
                        Featured
                      </span>
                    ) : null}
                  </div>

                  <h3 className="font-display mt-2 text-xl font-semibold text-white">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="transition-colors hover:text-cyan-300"
                    >
                      {project.title}
                    </Link>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {project.shortSummary}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologyNames.map((tech) => (
                      <li
                        key={tech}
                        className="rounded border border-white/10 bg-[#060611] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                  >
                    <span>Read case study</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-3">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-slate-300 hover:text-cyan-300"
                      >
                        <span>Live</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-slate-300 hover:text-cyan-300"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
