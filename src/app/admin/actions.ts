"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  MAX_FILE_SIZE,
  MAX_RESUME_SIZE,
  SUPPORTED_IMAGE_TYPES,
  SUPPORTED_RESUME_TYPES,
} from "@/lib/constants/portfolio";
import {
  aboutContentSchema,
  educationSchema,
  experienceSchema,
  heroContentSchema,
  profileSchema,
  projectSchema,
  seoSettingsSchema,
  socialLinkSchema,
  technologyCategorySchema,
  technologySchema,
  websiteSettingsSchema,
} from "@/lib/schemas/portfolio";
import { PUBLIC_PORTFOLIO_CACHE_TAG } from "@/lib/services/portfolio-service";
import { requireAdminSession } from "@/lib/supabase/auth";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export interface ActionResult {
  ok: boolean;
  message: string;
}

type PublishIntent = "draft" | "publish";

function parseCsvList(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseLineList(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") return [];
  return raw
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, "-")
    .replace(/-+/g, "-");
}

function revalidateAll(shouldRevalidatePublic: boolean) {
  revalidatePath("/admin", "layout");
  if (shouldRevalidatePublic) {
    revalidateTag(PUBLIC_PORTFOLIO_CACHE_TAG);
    revalidatePath("/");
    revalidatePath("/projects/[slug]", "page");
  }
}

export async function logoutAdminAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveProfileAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const intent = (formData.get("intent") as PublishIntent) || "draft";

  const candidate = {
    name: String(formData.get("name") ?? "").trim(),
    title: String(formData.get("title") ?? "").trim(),
    subtitle: String(formData.get("subtitle") ?? "").trim(),
    headline: String(formData.get("headline") ?? "").trim(),
    location: String(formData.get("location") ?? "").trim(),
    yearsExperience: String(formData.get("yearsExperience") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim() || null,
    pronouns: String(formData.get("pronouns") ?? "").trim() || null,
    languages: parseCsvList(formData.get("languages")),
    openToOpportunities: formData.get("openToOpportunities") === "on",
    availabilityStatus: String(formData.get("availabilityStatus") ?? "").trim(),
    avatarUrl: String(formData.get("avatarUrl") ?? "").trim() || null,
    status: intent === "publish" ? ("published" as const) : ("draft" as const),
  };

  const parsed = profileSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid profile data.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload: Record<string, unknown> = {
    name: parsed.data.name,
    title: parsed.data.title,
    subtitle: parsed.data.subtitle,
    headline: parsed.data.headline,
    location: parsed.data.location,
    years_experience: parsed.data.yearsExperience,
    email: parsed.data.email,
    phone: parsed.data.phone,
    pronouns: parsed.data.pronouns,
    languages: parsed.data.languages,
    open_to_opportunities: parsed.data.openToOpportunities,
    availability_status: parsed.data.availabilityStatus,
    avatar_url: parsed.data.avatarUrl,
    status: parsed.data.status,
  };

  if (intent === "publish") {
    payload.published_snapshot = parsed.data;
  }

  const { error } = await supabase.from("profiles").update(payload).eq("id", 1);
  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateAll(intent === "publish");
  return {
    ok: true,
    message:
      intent === "publish"
        ? "Profile published to live site."
        : "Profile draft saved (live site unchanged).",
  };
}

export async function uploadAvatarAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Please select an image file." };
  }
  if (
    !SUPPORTED_IMAGE_TYPES.includes(file.type as (typeof SUPPORTED_IMAGE_TYPES)[number])
  ) {
    return {
      ok: false,
      message: "Unsupported image type. Use JPEG, PNG, WebP, or AVIF.",
    };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, message: "Image exceeds 5 MB limit." };
  }

  const supabase = createSupabaseAdminClient();
  const path = `avatars/${Date.now()}-${sanitizeFileName(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await supabase.storage
    .from("portfolio-media")
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (uploadErr) {
    return { ok: false, message: uploadErr.message };
  }

  const { data: urlData } = supabase.storage.from("portfolio-media").getPublicUrl(path);

  const { error: updateErr } = await supabase
    .from("profiles")
    .update({ avatar_url: urlData.publicUrl, status: "draft" })
    .eq("id", 1);

  if (updateErr) {
    return { ok: false, message: updateErr.message };
  }

  revalidateAll(false);
  return {
    ok: true,
    message: "Avatar uploaded to draft profile. Click Publish Profile to go live.",
  };
}

export async function saveHeroAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const intent = (formData.get("intent") as PublishIntent) || "draft";

  const candidate = {
    headline: String(formData.get("headline") ?? "").trim(),
    supportingLine: String(formData.get("supportingLine") ?? "").trim(),
    primaryCtaLabel: String(formData.get("primaryCtaLabel") ?? "").trim(),
    secondaryCtaLabel: String(formData.get("secondaryCtaLabel") ?? "").trim(),
    resumeCtaLabel: String(formData.get("resumeCtaLabel") ?? "").trim(),
    demoLabel: String(formData.get("demoLabel") ?? "").trim(),
    demoSampleQuestion: String(formData.get("demoSampleQuestion") ?? "").trim(),
    demoProjectSlug: String(formData.get("demoProjectSlug") ?? "").trim(),
    status: intent === "publish" ? ("published" as const) : ("draft" as const),
  };

  const parsed = heroContentSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid hero data.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload: Record<string, unknown> = {
    headline: parsed.data.headline,
    supporting_line: parsed.data.supportingLine,
    primary_cta_label: parsed.data.primaryCtaLabel,
    secondary_cta_label: parsed.data.secondaryCtaLabel,
    resume_cta_label: parsed.data.resumeCtaLabel,
    demo_label: parsed.data.demoLabel,
    demo_sample_question: parsed.data.demoSampleQuestion,
    demo_project_slug: parsed.data.demoProjectSlug,
    status: parsed.data.status,
  };

  if (intent === "publish") {
    payload.published_snapshot = parsed.data;
  }

  const { error } = await supabase.from("hero_content").update(payload).eq("id", 1);
  if (error) return { ok: false, message: error.message };

  revalidateAll(intent === "publish");
  return {
    ok: true,
    message: intent === "publish" ? "Hero published to live site." : "Hero draft saved.",
  };
}

export async function saveAboutAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const intent = (formData.get("intent") as PublishIntent) || "draft";

  const candidate = {
    paragraphs: parseLineList(formData.get("paragraphs")),
    engineeringInterests: parseCsvList(formData.get("engineeringInterests")),
    services: parseCsvList(formData.get("services")),
    status: intent === "publish" ? ("published" as const) : ("draft" as const),
  };

  const parsed = aboutContentSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid about data.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload: Record<string, unknown> = {
    paragraphs: parsed.data.paragraphs,
    engineering_interests: parsed.data.engineeringInterests,
    services: parsed.data.services,
    status: parsed.data.status,
  };

  if (intent === "publish") {
    payload.published_snapshot = parsed.data;
  }

  const { error } = await supabase.from("about_content").update(payload).eq("id", 1);
  if (error) return { ok: false, message: error.message };

  revalidateAll(intent === "publish");
  return {
    ok: true,
    message:
      intent === "publish" ? "About section published." : "About section draft saved.",
  };
}

export async function saveWebsiteSettingsAction(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdminSession();
  const intent = (formData.get("intent") as PublishIntent) || "draft";

  const candidate = {
    siteTitle: String(formData.get("siteTitle") ?? "").trim(),
    activeResumeUrl: String(formData.get("activeResumeUrl") ?? "").trim() || null,
    activeResumeFileName:
      String(formData.get("activeResumeFileName") ?? "").trim() || null,
    sectionVisibility: {
      home: formData.get("vis_home") === "on",
      about: formData.get("vis_about") === "on",
      technologies: formData.get("vis_technologies") === "on",
      experience: formData.get("vis_experience") === "on",
      education: formData.get("vis_education") === "on",
      projects: formData.get("vis_projects") === "on",
      contact: formData.get("vis_contact") === "on",
    },
  };

  const parsed = websiteSettingsSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid settings.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload: Record<string, unknown> = {
    site_title: parsed.data.siteTitle,
    section_visibility: parsed.data.sectionVisibility,
  };

  if (intent === "publish") {
    payload.published_snapshot = parsed.data;
  }

  const { error } = await supabase.from("website_settings").update(payload).eq("id", 1);
  if (error) return { ok: false, message: error.message };

  revalidateAll(intent === "publish");
  return {
    ok: true,
    message:
      intent === "publish"
        ? "Website settings published."
        : "Website settings draft saved.",
  };
}

export async function saveSeoSettingsAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const intent = (formData.get("intent") as PublishIntent) || "draft";

  const candidate = {
    metaTitle: String(formData.get("metaTitle") ?? "").trim(),
    metaDescription: String(formData.get("metaDescription") ?? "").trim(),
    ogImageUrl: String(formData.get("ogImageUrl") ?? "").trim() || null,
    canonicalUrl: String(formData.get("canonicalUrl") ?? "").trim() || null,
    keywords: parseCsvList(formData.get("keywords")),
  };

  const parsed = seoSettingsSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid SEO settings.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload: Record<string, unknown> = {
    meta_title: parsed.data.metaTitle,
    meta_description: parsed.data.metaDescription,
    og_image_url: parsed.data.ogImageUrl,
    canonical_url: parsed.data.canonicalUrl,
    keywords: parsed.data.keywords,
  };

  if (intent === "publish") {
    payload.published_snapshot = parsed.data;
  }

  const { error } = await supabase.from("seo_settings").update(payload).eq("id", 1);
  if (error) return { ok: false, message: error.message };

  revalidateAll(intent === "publish");
  return {
    ok: true,
    message:
      intent === "publish" ? "SEO settings published." : "SEO settings draft saved.",
  };
}

type OrderableTable =
  | "technology_categories"
  | "technologies"
  | "experiences"
  | "education"
  | "projects"
  | "social_links";

export async function reorderRecordAction(
  table: OrderableTable,
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  const { data: rows, error } = await supabase
    .from(table)
    .select("id, display_order")
    .order("display_order", { ascending: true });

  if (error || !rows) {
    return { ok: false, message: error?.message ?? "Unable to reorder." };
  }

  const index = rows.findIndex((r) => r.id === id);
  if (index === -1) return { ok: false, message: "Record not found." };

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= rows.length) {
    return { ok: true, message: "Already at boundary." };
  }

  const current = rows[index]!;
  const swap = rows[targetIndex]!;

  await supabase
    .from(table)
    .update({ display_order: swap.display_order })
    .eq("id", current.id);
  await supabase
    .from(table)
    .update({ display_order: current.display_order })
    .eq("id", swap.id);

  revalidateAll(true);
  return { ok: true, message: "Order updated." };
}

export async function togglePublishFlagAction(
  table: Exclude<OrderableTable, "projects">,
  id: string,
  nextPublished: boolean,
): Promise<ActionResult> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase
    .from(table)
    .update({ is_published: nextPublished })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return {
    ok: true,
    message: nextPublished ? "Published." : "Unpublished.",
  };
}

export async function deleteCollectionRecordAction(
  table: OrderableTable | "contact_messages",
  id: string,
): Promise<ActionResult> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  revalidateAll(table !== "contact_messages");
  return { ok: true, message: "Record deleted." };
}

export async function upsertCategoryAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "").trim();

  const parsed = technologyCategorySchema.safeParse({
    slug: String(formData.get("slug") ?? "").trim(),
    name: String(formData.get("name") ?? "").trim(),
    displayOrder: Number(formData.get("displayOrder") ?? 0),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid category.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload = {
    slug: parsed.data.slug,
    name: parsed.data.name,
    display_order: parsed.data.displayOrder,
    is_published: parsed.data.isPublished,
  };

  const { error } = id
    ? await supabase.from("technology_categories").update(payload).eq("id", id)
    : await supabase.from("technology_categories").insert(payload);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return { ok: true, message: "Category saved." };
}

export async function upsertTechnologyAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const categorySlug = String(formData.get("categorySlug") ?? "").trim();

  const parsed = technologySchema.safeParse({
    slug: String(formData.get("slug") ?? "").trim(),
    name: String(formData.get("name") ?? "").trim(),
    categorySlug,
    iconKey: String(formData.get("iconKey") ?? "code").trim(),
    displayOrder: Number(formData.get("displayOrder") ?? 0),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success || !categoryId) {
    return {
      ok: false,
      message: parsed.error?.issues[0]?.message ?? "Invalid technology or category.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload = {
    category_id: categoryId,
    slug: parsed.data.slug,
    name: parsed.data.name,
    icon_key: parsed.data.iconKey,
    display_order: parsed.data.displayOrder,
    is_published: parsed.data.isPublished,
  };

  const { error } = id
    ? await supabase.from("technologies").update(payload).eq("id", id)
    : await supabase.from("technologies").insert(payload);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return { ok: true, message: "Technology saved." };
}

export async function upsertExperienceAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "").trim();

  const parsed = experienceSchema.safeParse({
    slug: String(formData.get("slug") ?? "").trim(),
    company: String(formData.get("company") ?? "").trim(),
    role: String(formData.get("role") ?? "").trim(),
    startDate: String(formData.get("startDate") ?? "").trim(),
    endDate: String(formData.get("endDate") ?? "").trim() || null,
    isCurrent: formData.get("isCurrent") === "on",
    location: String(formData.get("location") ?? "").trim() || null,
    summary: String(formData.get("summary") ?? "").trim() || null,
    contributions: parseLineList(formData.get("contributions")),
    displayOrder: Number(formData.get("displayOrder") ?? 0),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid experience data.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload = {
    slug: parsed.data.slug,
    company: parsed.data.company,
    role: parsed.data.role,
    start_date: parsed.data.startDate,
    end_date: parsed.data.endDate,
    is_current: parsed.data.isCurrent,
    location: parsed.data.location,
    summary: parsed.data.summary,
    contributions: parsed.data.contributions,
    display_order: parsed.data.displayOrder,
    is_published: parsed.data.isPublished,
  };

  const { error } = id
    ? await supabase.from("experiences").update(payload).eq("id", id)
    : await supabase.from("experiences").insert(payload);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return { ok: true, message: "Experience saved." };
}

export async function upsertEducationAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "").trim();

  const parsed = educationSchema.safeParse({
    slug: String(formData.get("slug") ?? "").trim(),
    degree: String(formData.get("degree") ?? "").trim(),
    college: String(formData.get("college") ?? "").trim(),
    university: String(formData.get("university") ?? "").trim(),
    city: String(formData.get("city") ?? "").trim(),
    graduationDate: String(formData.get("graduationDate") ?? "").trim(),
    displayOrder: Number(formData.get("displayOrder") ?? 0),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid education data.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload = {
    slug: parsed.data.slug,
    degree: parsed.data.degree,
    college: parsed.data.college,
    university: parsed.data.university,
    city: parsed.data.city,
    graduation_date: parsed.data.graduationDate,
    display_order: parsed.data.displayOrder,
    is_published: parsed.data.isPublished,
  };

  const { error } = id
    ? await supabase.from("education").update(payload).eq("id", id)
    : await supabase.from("education").insert(payload);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return { ok: true, message: "Education saved." };
}

export async function upsertProjectAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "").trim();
  const experienceId = String(formData.get("experienceId") ?? "").trim();
  const intent = (formData.get("intent") as PublishIntent) || "draft";

  const technologyNames = parseCsvList(formData.get("technologyNames"));
  const featuredOrderRaw = String(formData.get("featuredOrder") ?? "").trim();

  const candidate = {
    slug: String(formData.get("slug") ?? "").trim(),
    title: String(formData.get("title") ?? "").trim(),
    shortSummary: String(formData.get("shortSummary") ?? "").trim(),
    employerSlug: String(formData.get("employerSlug") ?? "").trim(),
    userNeed: String(formData.get("userNeed") ?? "").trim(),
    contribution: String(formData.get("contribution") ?? "").trim(),
    engineeringDecisions: parseLineList(formData.get("engineeringDecisions")),
    outcomes: parseLineList(formData.get("outcomes")),
    technologyNames,
    isFeatured: formData.get("isFeatured") === "on",
    featuredOrder: featuredOrderRaw ? Number(featuredOrderRaw) : null,
    displayOrder: Number(formData.get("displayOrder") ?? 0),
    liveUrl: String(formData.get("liveUrl") ?? "").trim() || null,
    repoUrl: String(formData.get("repoUrl") ?? "").trim() || null,
    media: [],
    status: intent === "publish" ? ("published" as const) : ("draft" as const),
  };

  const parsed = projectSchema.safeParse(candidate);
  if (!parsed.success || !experienceId) {
    return {
      ok: false,
      message: parsed.error?.issues[0]?.message ?? "Invalid project data.",
    };
  }

  const supabase = createSupabaseAdminClient();
  let existingMedia: unknown[] = [];

  if (id) {
    const { data: mediaRows } = await supabase
      .from("project_media")
      .select("*")
      .eq("project_id", id)
      .order("display_order", { ascending: true });

    existingMedia = (mediaRows ?? []).map((m) => ({
      id: m.id,
      storagePath: m.storage_path,
      publicUrl: m.public_url,
      altText: m.alt_text,
      caption: m.caption ?? null,
      displayOrder: m.display_order,
      isCover: Boolean(m.is_cover),
    }));
  }

  const payload: Record<string, unknown> = {
    slug: parsed.data.slug,
    title: parsed.data.title,
    short_summary: parsed.data.shortSummary,
    experience_id: experienceId,
    user_need: parsed.data.userNeed,
    contribution: parsed.data.contribution,
    engineering_decisions: parsed.data.engineeringDecisions,
    outcomes: parsed.data.outcomes,
    is_featured: parsed.data.isFeatured,
    featured_order: parsed.data.featuredOrder,
    display_order: parsed.data.displayOrder,
    live_url: parsed.data.liveUrl,
    repo_url: parsed.data.repoUrl,
    status: parsed.data.status,
  };

  if (intent === "publish") {
    payload.published_snapshot = {
      ...parsed.data,
      media: existingMedia,
    };
  }

  const res = id
    ? await supabase.from("projects").update(payload).eq("id", id).select("id").single()
    : await supabase.from("projects").insert(payload).select("id").single();

  if (res.error || !res.data) {
    return { ok: false, message: res.error?.message ?? "Save failed." };
  }

  const savedProjectId = res.data.id as string;

  // Sync project_technologies
  await supabase.from("project_technologies").delete().eq("project_id", savedProjectId);

  const { data: allTechs } = await supabase.from("technologies").select("id, name");

  const techIdByName = new Map(
    (allTechs ?? []).map((t) => [(t.name as string).toLowerCase(), t.id as string]),
  );

  const joinRows = technologyNames
    .map((name) => {
      const techId = techIdByName.get(name.toLowerCase());
      return techId ? { project_id: savedProjectId, technology_id: techId } : null;
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (joinRows.length > 0) {
    await supabase.from("project_technologies").insert(joinRows);
  }

  revalidateAll(intent === "publish");
  return {
    ok: true,
    message:
      intent === "publish"
        ? "Project published to live site."
        : "Project draft saved (live snapshot preserved).",
  };
}

export async function uploadProjectMediaAction(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdminSession();
  const projectId = String(formData.get("projectId") ?? "").trim();
  const altText = String(formData.get("altText") ?? "").trim();
  const caption = String(formData.get("caption") ?? "").trim() || null;
  const isCover = formData.get("isCover") === "on";
  const file = formData.get("file");

  if (!projectId || !altText) {
    return { ok: false, message: "Project and alt text are required." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Please select an image file." };
  }
  if (
    !SUPPORTED_IMAGE_TYPES.includes(file.type as (typeof SUPPORTED_IMAGE_TYPES)[number])
  ) {
    return {
      ok: false,
      message: "Unsupported image type. Use JPEG, PNG, WebP, or AVIF.",
    };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, message: "Image exceeds 5 MB limit." };
  }

  const supabase = createSupabaseAdminClient();
  const storagePath = `projects/${projectId}/${Date.now()}-${sanitizeFileName(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await supabase.storage
    .from("portfolio-media")
    .upload(storagePath, buffer, { contentType: file.type, upsert: false });

  if (uploadErr) return { ok: false, message: uploadErr.message };

  const { data: urlData } = supabase.storage
    .from("portfolio-media")
    .getPublicUrl(storagePath);

  if (isCover) {
    await supabase
      .from("project_media")
      .update({ is_cover: false })
      .eq("project_id", projectId);
  }

  const { error: insertErr } = await supabase.from("project_media").insert({
    project_id: projectId,
    storage_path: storagePath,
    public_url: urlData.publicUrl,
    alt_text: altText,
    caption,
    is_cover: isCover,
  });

  if (insertErr) return { ok: false, message: insertErr.message };

  revalidateAll(false);
  return {
    ok: true,
    message: "Media uploaded. Publish the project to update the live site.",
  };
}

export async function deleteProjectMediaAction(
  mediaId: string,
  storagePath: string,
): Promise<ActionResult> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  await supabase.storage.from("portfolio-media").remove([storagePath]);
  const { error } = await supabase.from("project_media").delete().eq("id", mediaId);

  if (error) return { ok: false, message: error.message };

  revalidateAll(false);
  return { ok: true, message: "Media deleted." };
}

export async function upsertSocialLinkAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "").trim();

  const parsed = socialLinkSchema.safeParse({
    slug: String(formData.get("slug") ?? "").trim(),
    platform: String(formData.get("platform") ?? "").trim(),
    label: String(formData.get("label") ?? "").trim(),
    url: String(formData.get("url") ?? "").trim(),
    displayOrder: Number(formData.get("displayOrder") ?? 0),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid social link.",
    };
  }

  const supabase = createSupabaseAdminClient();
  const payload = {
    slug: parsed.data.slug,
    platform: parsed.data.platform,
    label: parsed.data.label,
    url: parsed.data.url,
    display_order: parsed.data.displayOrder,
    is_published: parsed.data.isPublished,
  };

  const { error } = id
    ? await supabase.from("social_links").update(payload).eq("id", id)
    : await supabase.from("social_links").insert(payload);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return { ok: true, message: "Social link saved." };
}

export async function uploadResumeAction(formData: FormData): Promise<ActionResult> {
  await requireAdminSession();
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Please select a PDF résumé file." };
  }
  if (
    !SUPPORTED_RESUME_TYPES.includes(file.type as (typeof SUPPORTED_RESUME_TYPES)[number])
  ) {
    return { ok: false, message: "Only PDF files are supported." };
  }
  if (file.size > MAX_RESUME_SIZE) {
    return { ok: false, message: "Résumé exceeds 10 MB limit." };
  }

  const supabase = createSupabaseAdminClient();
  const storagePath = `resumes/${Date.now()}-${sanitizeFileName(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await supabase.storage
    .from("portfolio-resumes")
    .upload(storagePath, buffer, { contentType: file.type, upsert: false });

  if (uploadErr) return { ok: false, message: uploadErr.message };

  const { data: urlData } = supabase.storage
    .from("portfolio-resumes")
    .getPublicUrl(storagePath);

  await supabase.from("resume_files").update({ is_active: false }).neq("id", "");

  const { error: insertErr } = await supabase.from("resume_files").insert({
    file_name: file.name,
    storage_path: storagePath,
    public_url: urlData.publicUrl,
    file_size: file.size,
    mime_type: file.type,
    is_active: true,
  });

  if (insertErr) return { ok: false, message: insertErr.message };

  revalidateAll(true);
  return { ok: true, message: "Résumé uploaded and set active." };
}

export async function activateResumeAction(resumeId: string): Promise<ActionResult> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  await supabase.from("resume_files").update({ is_active: false }).neq("id", "");
  const { error } = await supabase
    .from("resume_files")
    .update({ is_active: true })
    .eq("id", resumeId);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return { ok: true, message: "Active résumé updated." };
}

export async function deleteResumeAction(
  resumeId: string,
  storagePath: string,
): Promise<ActionResult> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  await supabase.storage.from("portfolio-resumes").remove([storagePath]);
  const { error } = await supabase.from("resume_files").delete().eq("id", resumeId);

  if (error) return { ok: false, message: error.message };

  revalidateAll(true);
  return { ok: true, message: "Résumé deleted." };
}

export async function updateContactMessageStatusAction(
  id: string,
  status: "unread" | "read" | "archived",
): Promise<ActionResult> {
  await requireAdminSession();
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase
    .from("contact_messages")
    .update({ status })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };

  revalidateAll(false);
  return { ok: true, message: `Message marked as ${status}.` };
}
