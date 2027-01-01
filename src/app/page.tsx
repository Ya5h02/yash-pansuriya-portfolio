import Link from "next/link";
import {
  ArrowDownRight,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";
import { StaggerContainer, StaggerItem } from "@/components/motion/reveal";
import { AboutSection } from "@/components/portfolio/about-section";
import { ContactSection } from "@/components/portfolio/contact-section";
import { EducationSection } from "@/components/portfolio/education-section";
import { ExperienceSection } from "@/components/portfolio/experience-section";
import { HeroOrbitalStage } from "@/components/portfolio/hero-orbital-stage";
import { ProjectsSection } from "@/components/portfolio/projects-section";
import { RoleRotator } from "@/components/portfolio/role-rotator";
import { TechnologiesSection } from "@/components/portfolio/technologies-section";
import { getPublicPortfolioData } from "@/lib/services/portfolio-service";

export default async function HomePage() {
  const {
    profile,
    hero,
    about,
    technologyCategories,
    technologies,
    experiences,
    education,
    projects,
    socialLinks,
    websiteSettings,
  } = await getPublicPortfolioData();

  const visibility = websiteSettings.sectionVisibility;
  const publishedCategoriesCount = technologyCategories.filter(
    (c) => c.isPublished,
  ).length;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location,
    },
    sameAs: socialLinks.filter((link) => link.isPublished).map((link) => link.url),
    alumniOf: education
      .filter((edu) => edu.isPublished)
      .map((edu) => ({
        "@type": "CollegeOrUniversity",
        name: edu.university,
      })),
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      {visibility.home ? (
        <section
          id="home"
          className="relative flex min-h-[calc(100vh-5rem)] flex-col justify-center py-12 lg:py-16"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
            <StaggerContainer className="lg:col-span-7">
              <StaggerItem className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-[#0b0d1e]/90 px-3.5 py-1 font-mono text-xs tracking-wider text-cyan-300 uppercase">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                  {profile.availabilityStatus}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
                  {profile.location}
                </span>
              </StaggerItem>

              <StaggerItem>
                <p className="mt-6 font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
                  {profile.title}
                </p>
                <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  <span className="block text-white">Hi, I&apos;m</span>
                  <span className="animate-gradient-flow mt-1 block bg-gradient-to-r from-cyan-300 via-violet-400 to-cyan-300 bg-clip-text text-transparent">
                    {profile.name}
                  </span>
                </h1>
              </StaggerItem>

              <StaggerItem>
                <RoleRotator />
              </StaggerItem>

              <StaggerItem>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                  {hero.headline}
                </p>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                  {hero.supportingLine}
                </p>
              </StaggerItem>

              <StaggerItem className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="#projects"
                  className="cyber-chamfer inline-flex min-h-[44px] items-center gap-2 bg-gradient-to-r from-cyan-400 to-violet-500 px-6 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#060611] uppercase transition-all duration-200 hover:brightness-110 sm:text-sm"
                >
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  href="#contact"
                  className="cyber-chamfer inline-flex min-h-[44px] items-center gap-2 border border-cyan-400/35 bg-[#0b0d1e]/90 px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-cyan-200 uppercase transition-colors hover:border-cyan-300 hover:bg-cyan-400/10 sm:text-sm"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{hero.secondaryCtaLabel}</span>
                </Link>

                {websiteSettings.activeResumeUrl ? (
                  <a
                    href={websiteSettings.activeResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-white/15 px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-white/30 hover:text-white"
                  >
                    {hero.resumeCtaLabel}
                  </a>
                ) : null}
              </StaggerItem>

              {/* 3 Highlights */}
              <StaggerItem className="mt-8 grid max-w-xl grid-cols-3 gap-3">
                <div className="rounded-lg border border-white/10 bg-[#0b0d1e]/80 p-3.5 transition-colors hover:border-cyan-400/35">
                  <p className="font-display text-xl font-bold text-cyan-300 sm:text-2xl">
                    3+
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                    Years Exp.
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0b0d1e]/80 p-3.5 transition-colors hover:border-violet-400/35">
                  <p className="font-display text-xl font-bold text-violet-300 sm:text-2xl">
                    10+
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400">Projects</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0b0d1e]/80 p-3.5 transition-colors hover:border-cyan-400/35">
                  <p className="font-display text-xl font-bold text-cyan-300 sm:text-2xl">
                    {publishedCategoriesCount}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                    Tech Domains
                  </p>
                </div>
              </StaggerItem>

              {/* Social & Email Icon Links */}
              <StaggerItem className="mt-6 flex flex-wrap items-center gap-2.5">
                {socialLinks
                  .filter((link) => link.isPublished)
                  .map((link) => {
                    const slug = link.slug.toLowerCase();
                    const SocialIcon =
                      slug === "github"
                        ? Github
                        : slug === "linkedin"
                          ? Linkedin
                          : ExternalLink;

                    return (
                      <a
                        key={link.slug}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.label}
                        title={link.label}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0b0d1e]/90 text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-300"
                      >
                        <SocialIcon className="h-4 w-4" aria-hidden="true" />
                      </a>
                    );
                  })}
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Send email"
                  title={profile.email}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0b0d1e]/90 text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-300"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </a>
              </StaggerItem>
            </StaggerContainer>

            <div className="lg:col-span-5">
              <HeroOrbitalStage
                name={profile.name}
                avatarUrl={profile.avatarUrl}
                yearsExperience={profile.yearsExperience}
              />
            </div>
          </div>

          <a
            href="#about"
            aria-label="Scroll to About section"
            className="mt-8 hidden flex-col items-center gap-2 self-center font-mono text-[10px] tracking-[0.25em] text-slate-400 uppercase transition-colors hover:text-cyan-300 lg:flex"
          >
            <span>Scroll</span>
            <span className="h-8 w-px animate-pulse bg-gradient-to-b from-cyan-400 to-transparent" />
          </a>
        </section>
      ) : null}

      {visibility.about ? <AboutSection about={about} profile={profile} /> : null}

      {visibility.technologies ? (
        <TechnologiesSection
          categories={technologyCategories}
          technologies={technologies}
          projects={projects}
        />
      ) : null}

      {visibility.experience ? (
        <ExperienceSection experiences={experiences} projects={projects} />
      ) : null}

      {visibility.education ? <EducationSection education={education} /> : null}

      {visibility.projects ? (
        <ProjectsSection projects={projects} experiences={experiences} />
      ) : null}

      {visibility.contact ? (
        <ContactSection profile={profile} socialLinks={socialLinks} />
      ) : null}
    </main>
  );
}
