import type {
  AboutContent,
  Education,
  Experience,
  HeroContent,
  Profile,
  Project,
  ProjectMedia,
  SeoSettings,
  SocialLink,
  Technology,
  TechnologyCategory,
  WebsiteSettings,
} from "@/lib/schemas/portfolio";
import { requireAdminSession } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export interface AdminResumeFile {
  id: string;
  fileName: string;
  storagePath: string;
  publicUrl: string;
  fileSize: number;
  mimeType: string;
  isActive: boolean;
  uploadedAt: string;
}

export interface AdminContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: "unread" | "read" | "archived";
  createdAt: string;
}

export interface AdminRecordWithId<T> {
  id: string;
  data: T;
}

export interface AdminProjectRecord extends Project {
  id: string;
  experienceId: string;
  hasPublishedSnapshot: boolean;
}

export interface AdminDashboardData {
  profile: Profile & { hasPublishedSnapshot: boolean };
  hero: HeroContent & { hasPublishedSnapshot: boolean };
  about: AboutContent & { hasPublishedSnapshot: boolean };
  websiteSettings: WebsiteSettings & { hasPublishedSnapshot: boolean };
  seoSettings: SeoSettings & { hasPublishedSnapshot: boolean };
  technologyCategories: Array<TechnologyCategory & { id: string }>;
  technologies: Array<Technology & { id: string; categoryId: string }>;
  experiences: Array<Experience & { id: string }>;
  education: Array<Education & { id: string }>;
  projects: AdminProjectRecord[];
  socialLinks: Array<SocialLink & { id: string }>;
  resumeFiles: AdminResumeFile[];
  contactMessages: AdminContactMessage[];
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  const [
    profileRes,
    heroRes,
    aboutRes,
    settingsRes,
    seoRes,
    categoriesRes,
    technologiesRes,
    experiencesRes,
    educationRes,
    projectsRes,
    projectTechRes,
    projectMediaRes,
    socialLinksRes,
    resumeRes,
    messagesRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", 1).single(),
    supabase.from("hero_content").select("*").eq("id", 1).single(),
    supabase.from("about_content").select("*").eq("id", 1).single(),
    supabase.from("website_settings").select("*").eq("id", 1).single(),
    supabase.from("seo_settings").select("*").eq("id", 1).single(),
    supabase
      .from("technology_categories")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase.from("technologies").select("*").order("display_order", { ascending: true }),
    supabase.from("experiences").select("*").order("display_order", { ascending: true }),
    supabase.from("education").select("*").order("display_order", { ascending: true }),
    supabase.from("projects").select("*").order("display_order", { ascending: true }),
    supabase.from("project_technologies").select("*"),
    supabase
      .from("project_media")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase.from("social_links").select("*").order("display_order", { ascending: true }),
    supabase.from("resume_files").select("*").order("uploaded_at", { ascending: false }),
    supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const categoryRows = categoriesRes.data ?? [];
  const categorySlugById = new Map(
    categoryRows.map((c) => [c.id as string, c.slug as string]),
  );

  const techRows = technologiesRes.data ?? [];
  const techNameById = new Map(techRows.map((t) => [t.id as string, t.name as string]));

  const expRows = experiencesRes.data ?? [];
  const expSlugById = new Map(expRows.map((e) => [e.id as string, e.slug as string]));

  const resumeFiles: AdminResumeFile[] = (resumeRes.data ?? []).map((r) => ({
    id: r.id as string,
    fileName: r.file_name as string,
    storagePath: r.storage_path as string,
    publicUrl: r.public_url as string,
    fileSize: r.file_size as number,
    mimeType: r.mime_type as string,
    isActive: Boolean(r.is_active),
    uploadedAt: r.uploaded_at as string,
  }));

  const activeResume = resumeFiles.find((r) => r.isActive) ?? null;

  const mediaByProjectId = new Map<string, ProjectMedia[]>();
  for (const m of projectMediaRes.data ?? []) {
    const pid = m.project_id as string;
    const list = mediaByProjectId.get(pid) ?? [];
    list.push({
      id: m.id as string,
      storagePath: m.storage_path as string,
      publicUrl: m.public_url as string,
      altText: m.alt_text as string,
      caption: (m.caption as string | null) ?? null,
      displayOrder: m.display_order as number,
      isCover: Boolean(m.is_cover),
    });
    mediaByProjectId.set(pid, list);
  }

  const techNamesByProjectId = new Map<string, string[]>();
  for (const pt of projectTechRes.data ?? []) {
    const pid = pt.project_id as string;
    const tName = techNameById.get(pt.technology_id as string);
    if (!tName) continue;
    const list = techNamesByProjectId.get(pid) ?? [];
    list.push(tName);
    techNamesByProjectId.set(pid, list);
  }

  const p = profileRes.data;
  const h = heroRes.data;
  const a = aboutRes.data;
  const ws = settingsRes.data;
  const seo = seoRes.data;

  return {
    profile: {
      name: p.name as string,
      title: p.title as string,
      subtitle: p.subtitle as string,
      headline: p.headline as string,
      location: p.location as string,
      yearsExperience: p.years_experience as string,
      email: p.email as string,
      phone: (p.phone as string | null) ?? null,
      pronouns: (p.pronouns as string | null) ?? null,
      languages: (p.languages as string[]) ?? [],
      openToOpportunities: Boolean(p.open_to_opportunities),
      availabilityStatus: p.availability_status as string,
      avatarUrl: (p.avatar_url as string | null) ?? null,
      status: p.status as "draft" | "published",
      hasPublishedSnapshot: Boolean(p.published_snapshot),
    },
    hero: {
      headline: h.headline as string,
      supportingLine: h.supporting_line as string,
      primaryCtaLabel: h.primary_cta_label as string,
      secondaryCtaLabel: h.secondary_cta_label as string,
      resumeCtaLabel: h.resume_cta_label as string,
      demoLabel: h.demo_label as string,
      demoSampleQuestion: h.demo_sample_question as string,
      demoProjectSlug: h.demo_project_slug as string,
      status: h.status as "draft" | "published",
      hasPublishedSnapshot: Boolean(h.published_snapshot),
    },
    about: {
      paragraphs: (a.paragraphs as string[]) ?? [],
      engineeringInterests: (a.engineering_interests as string[]) ?? [],
      services: (a.services as string[]) ?? [],
      status: a.status as "draft" | "published",
      hasPublishedSnapshot: Boolean(a.published_snapshot),
    },
    websiteSettings: {
      siteTitle: ws.site_title as string,
      activeResumeUrl: activeResume?.publicUrl ?? null,
      activeResumeFileName: activeResume?.fileName ?? null,
      sectionVisibility: ws.section_visibility as WebsiteSettings["sectionVisibility"],
      hasPublishedSnapshot: Boolean(ws.published_snapshot),
    },
    seoSettings: {
      metaTitle: seo.meta_title as string,
      metaDescription: seo.meta_description as string,
      ogImageUrl: (seo.og_image_url as string | null) ?? null,
      canonicalUrl: (seo.canonical_url as string | null) ?? null,
      keywords: (seo.keywords as string[]) ?? [],
      hasPublishedSnapshot: Boolean(seo.published_snapshot),
    },
    technologyCategories: categoryRows.map((c) => ({
      id: c.id as string,
      slug: c.slug as string,
      name: c.name as string,
      displayOrder: c.display_order as number,
      isPublished: Boolean(c.is_published),
    })),
    technologies: techRows.map((t) => ({
      id: t.id as string,
      categoryId: t.category_id as string,
      slug: t.slug as string,
      name: t.name as string,
      categorySlug: categorySlugById.get(t.category_id as string) ?? "",
      iconKey: (t.icon_key as string) ?? "code",
      displayOrder: t.display_order as number,
      isPublished: Boolean(t.is_published),
    })),
    experiences: expRows.map((e) => ({
      id: e.id as string,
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
      isPublished: Boolean(e.is_published),
    })),
    education: (educationRes.data ?? []).map((ed) => ({
      id: ed.id as string,
      slug: ed.slug as string,
      degree: ed.degree as string,
      college: ed.college as string,
      university: ed.university as string,
      city: ed.city as string,
      graduationDate: ed.graduation_date as string,
      displayOrder: ed.display_order as number,
      isPublished: Boolean(ed.is_published),
    })),
    projects: (projectsRes.data ?? []).map((proj) => ({
      id: proj.id as string,
      experienceId: proj.experience_id as string,
      slug: proj.slug as string,
      title: proj.title as string,
      shortSummary: proj.short_summary as string,
      employerSlug: expSlugById.get(proj.experience_id as string) ?? "",
      userNeed: proj.user_need as string,
      contribution: proj.contribution as string,
      engineeringDecisions: (proj.engineering_decisions as string[]) ?? [],
      outcomes: (proj.outcomes as string[]) ?? [],
      technologyNames: techNamesByProjectId.get(proj.id as string) ?? [],
      isFeatured: Boolean(proj.is_featured),
      featuredOrder: (proj.featured_order as number | null) ?? null,
      displayOrder: proj.display_order as number,
      liveUrl: (proj.live_url as string | null) ?? null,
      repoUrl: (proj.repo_url as string | null) ?? null,
      media: mediaByProjectId.get(proj.id as string) ?? [],
      status: proj.status as "draft" | "published",
      hasPublishedSnapshot: Boolean(proj.published_snapshot),
    })),
    socialLinks: (socialLinksRes.data ?? []).map((s) => ({
      id: s.id as string,
      slug: s.slug as string,
      platform: s.platform as string,
      label: s.label as string,
      url: s.url as string,
      displayOrder: s.display_order as number,
      isPublished: Boolean(s.is_published),
    })),
    resumeFiles,
    contactMessages: (messagesRes.data ?? []).map((m) => ({
      id: m.id as string,
      name: m.name as string,
      email: m.email as string,
      message: m.message as string,
      status: m.status as "unread" | "read" | "archived",
      createdAt: m.created_at as string,
    })),
  };
}
