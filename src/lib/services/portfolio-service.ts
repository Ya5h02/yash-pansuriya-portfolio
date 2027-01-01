import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { portfolioSeedData } from "@/lib/data/portfolio-seed";
import type {
  AboutContent,
  Education,
  Experience,
  HeroContent,
  PortfolioSeedData,
  Profile,
  Project,
  SeoSettings,
  SocialLink,
  Technology,
  TechnologyCategory,
  WebsiteSettings,
} from "@/lib/schemas/portfolio";
import {
  getSupabasePublicConfig,
  isSupabasePublicConfigured,
} from "@/lib/supabase/config";

export const PUBLIC_PORTFOLIO_CACHE_TAG = "portfolio-public";

async function fetchPublicPortfolioFromSupabase(): Promise<PortfolioSeedData> {
  if (!isSupabasePublicConfigured()) {
    return portfolioSeedData;
  }

  try {
    const { url, publishableKey } = getSupabasePublicConfig();
    const supabase = createClient(url, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const [
      profileRes,
      heroRes,
      aboutRes,
      categoriesRes,
      technologiesRes,
      experiencesRes,
      educationRes,
      projectsRes,
      socialLinksRes,
      websiteSettingsRes,
      seoSettingsRes,
      activeResumeRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", 1).maybeSingle(),
      supabase.from("hero_content").select("*").eq("id", 1).maybeSingle(),
      supabase.from("about_content").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("technology_categories")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("technologies")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("experiences")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("education")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase.from("projects").select("*").order("display_order", { ascending: true }),
      supabase
        .from("social_links")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase.from("website_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("seo_settings").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("resume_files")
        .select("file_name, public_url")
        .eq("is_active", true)
        .maybeSingle(),
    ]);

    // If database is not seeded yet, safely fall back to typed seed data
    if (!profileRes.data || !heroRes.data || !aboutRes.data) {
      return portfolioSeedData;
    }

    const profile =
      (profileRes.data.published_snapshot as Profile | null) ?? portfolioSeedData.profile;

    const hero =
      (heroRes.data.published_snapshot as HeroContent | null) ?? portfolioSeedData.hero;

    const about =
      (aboutRes.data.published_snapshot as AboutContent | null) ??
      portfolioSeedData.about;

    const categoryRows = categoriesRes.data ?? [];
    const categorySlugById = new Map(
      categoryRows.map((c) => [c.id as string, c.slug as string]),
    );

    const technologyCategories: TechnologyCategory[] = categoryRows.map((c) => ({
      slug: c.slug as string,
      name: c.name as string,
      displayOrder: c.display_order as number,
      isPublished: c.is_published as boolean,
    }));

    const technologies: Technology[] = (technologiesRes.data ?? [])
      .map((t) => {
        const categorySlug = categorySlugById.get(t.category_id as string);
        if (!categorySlug) return null;
        return {
          slug: t.slug as string,
          name: t.name as string,
          categorySlug,
          iconKey: (t.icon_key as string) ?? "code",
          displayOrder: t.display_order as number,
          isPublished: t.is_published as boolean,
        };
      })
      .filter((t): t is Technology => t !== null);

    const experiences: Experience[] = (experiencesRes.data ?? []).map((e) => ({
      slug: e.slug as string,
      company: e.company as string,
      role: e.role as string,
      startDate: e.start_date as string,
      endDate: (e.end_date as string | null) ?? null,
      isCurrent: Boolean(e.is_current),
      location: (e.location as string | null) ?? null,
      summary: (e.summary as string | null) ?? null,
      contributions: (e.contributions as string[]) ?? [],
      displayOrder: e.display_order as number,
      isPublished: e.is_published as boolean,
    }));

    const education: Education[] = (educationRes.data ?? []).map((ed) => ({
      slug: ed.slug as string,
      degree: ed.degree as string,
      college: ed.college as string,
      university: ed.university as string,
      city: ed.city as string,
      graduationDate: ed.graduation_date as string,
      displayOrder: ed.display_order as number,
      isPublished: ed.is_published as boolean,
    }));

    const projects: Project[] = (projectsRes.data ?? [])
      .map((p) => {
        const snapshot = p.published_snapshot as Project | null;
        if (snapshot) return snapshot;
        if (p.status !== "published") return null;
        return null;
      })
      .filter((p): p is Project => p !== null);

    const socialLinks: SocialLink[] = (socialLinksRes.data ?? []).map((s) => ({
      slug: s.slug as string,
      platform: s.platform as string,
      label: s.label as string,
      url: s.url as string,
      displayOrder: s.display_order as number,
      isPublished: s.is_published as boolean,
    }));

    const rawWebsiteSettings =
      (websiteSettingsRes.data?.published_snapshot as WebsiteSettings | null) ??
      portfolioSeedData.websiteSettings;

    const websiteSettings: WebsiteSettings = {
      ...rawWebsiteSettings,
      activeResumeUrl:
        (activeResumeRes.data?.public_url as string | undefined) ??
        rawWebsiteSettings.activeResumeUrl,
      activeResumeFileName:
        (activeResumeRes.data?.file_name as string | undefined) ??
        rawWebsiteSettings.activeResumeFileName,
    };

    const seoSettings =
      (seoSettingsRes.data?.published_snapshot as SeoSettings | null) ??
      portfolioSeedData.seoSettings;

    return {
      profile,
      hero,
      about,
      technologyCategories:
        technologyCategories.length > 0
          ? technologyCategories
          : portfolioSeedData.technologyCategories,
      technologies:
        technologies.length > 0 ? technologies : portfolioSeedData.technologies,
      experiences: experiences.length > 0 ? experiences : portfolioSeedData.experiences,
      education: education.length > 0 ? education : portfolioSeedData.education,
      projects: projects.length > 0 ? projects : portfolioSeedData.projects,
      socialLinks,
      websiteSettings,
      seoSettings,
    };
  } catch {
    return portfolioSeedData;
  }
}

export const getPublicPortfolioData = unstable_cache(
  fetchPublicPortfolioFromSupabase,
  ["public-portfolio-data"],
  {
    tags: [PUBLIC_PORTFOLIO_CACHE_TAG],
    revalidate: 3600,
  },
);

export async function getPublicProjectBySlug(slug: string): Promise<{
  project: Project | null;
  employer: Experience | null;
}> {
  const data = await getPublicPortfolioData();
  const project =
    data.projects.find((item) => item.slug === slug && item.status === "published") ??
    null;

  if (!project) {
    return { project: null, employer: null };
  }

  const employer =
    data.experiences.find((exp) => exp.slug === project.employerSlug) ?? null;

  return { project, employer };
}
