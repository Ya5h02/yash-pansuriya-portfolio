import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AboutSection } from "@/components/portfolio/about-section";
import { ContactSection } from "@/components/portfolio/contact-section";
import { EducationSection } from "@/components/portfolio/education-section";
import { ExperienceSection } from "@/components/portfolio/experience-section";
import { HeroOrbitalStage } from "@/components/portfolio/hero-orbital-stage";
import { ProjectsSection } from "@/components/portfolio/projects-section";
import { RoleRotator } from "@/components/portfolio/role-rotator";
import { TechnologiesSection } from "@/components/portfolio/technologies-section";
import { getAdminDashboardData } from "@/lib/services/admin-service";
import { requireAdminSession } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export default async function AdminPreviewPage() {
  await requireAdminSession();
  const data = await getAdminDashboardData();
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
  } = data;

  const visibility = websiteSettings.sectionVisibility;

  return (
    <div className="min-h-screen">
      <div className="sticky top-16 z-30 border-b border-amber-400/30 bg-amber-500/10 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <p className="font-mono text-xs text-amber-200">
            PRIVATE OWNER DRAFT PREVIEW (Unpublished edits visible here only)
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-[#060611] px-3 py-1 font-mono text-xs text-amber-200 hover:bg-amber-400/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Admin</span>
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {visibility.home ? (
          <section className="grid items-center gap-10 py-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-cyan-300 uppercase">
                {profile.availabilityStatus}
              </p>
              <h1 className="font-display mt-3 text-4xl font-bold text-white sm:text-5xl">
                {profile.name}
              </h1>
              <RoleRotator />
              <p className="mt-4 text-lg text-slate-200">{hero.headline}</p>
              <p className="mt-2 text-sm text-slate-400">{hero.supportingLine}</p>
            </div>
            <div className="lg:col-span-5">
              <HeroOrbitalStage
                name={profile.name}
                avatarUrl={profile.avatarUrl}
                yearsExperience={profile.yearsExperience}
              />
            </div>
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
    </div>
  );
}
