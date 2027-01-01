import { createClient } from "@supabase/supabase-js";
import { portfolioSeedData } from "../src/lib/data/portfolio-seed";

async function seed() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in environment.",
    );
  }

  const supabase = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const adminUserId = process.env.ADMIN_USER_ID?.trim();
  if (adminUserId) {
    const { error } = await supabase
      .from("portfolio_owners")
      .upsert(
        { user_id: adminUserId },
        { onConflict: "user_id", ignoreDuplicates: true },
      );
    if (error) {
      throw new Error(`Failed to seed portfolio_owners: ${error.message}`);
    }
  }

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
    seoSettings,
  } = portfolioSeedData;

  // 1. Singletons (insert only if id = 1 does not exist)
  const { error: profileErr } = await supabase.from("profiles").upsert(
    {
      id: 1,
      name: profile.name,
      title: profile.title,
      subtitle: profile.subtitle,
      headline: profile.headline,
      location: profile.location,
      years_experience: profile.yearsExperience,
      email: profile.email,
      phone: profile.phone,
      pronouns: profile.pronouns,
      languages: profile.languages,
      open_to_opportunities: profile.openToOpportunities,
      availability_status: profile.availabilityStatus,
      avatar_url: profile.avatarUrl,
      status: profile.status,
      published_snapshot: profile,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (profileErr) throw new Error(`profiles seed failed: ${profileErr.message}`);

  const { error: heroErr } = await supabase.from("hero_content").upsert(
    {
      id: 1,
      headline: hero.headline,
      supporting_line: hero.supportingLine,
      primary_cta_label: hero.primaryCtaLabel,
      secondary_cta_label: hero.secondaryCtaLabel,
      resume_cta_label: hero.resumeCtaLabel,
      demo_label: hero.demoLabel,
      demo_sample_question: hero.demoSampleQuestion,
      demo_project_slug: hero.demoProjectSlug,
      status: hero.status,
      published_snapshot: hero,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (heroErr) throw new Error(`hero_content seed failed: ${heroErr.message}`);

  const { error: aboutErr } = await supabase.from("about_content").upsert(
    {
      id: 1,
      paragraphs: about.paragraphs,
      engineering_interests: about.engineeringInterests,
      services: about.services,
      status: about.status,
      published_snapshot: about,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (aboutErr) throw new Error(`about_content seed failed: ${aboutErr.message}`);

  const { error: settingsErr } = await supabase.from("website_settings").upsert(
    {
      id: 1,
      site_title: websiteSettings.siteTitle,
      section_visibility: websiteSettings.sectionVisibility,
      published_snapshot: websiteSettings,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (settingsErr) {
    throw new Error(`website_settings seed failed: ${settingsErr.message}`);
  }

  const { error: seoErr } = await supabase.from("seo_settings").upsert(
    {
      id: 1,
      meta_title: seoSettings.metaTitle,
      meta_description: seoSettings.metaDescription,
      og_image_url: seoSettings.ogImageUrl,
      canonical_url: seoSettings.canonicalUrl,
      keywords: seoSettings.keywords,
      published_snapshot: seoSettings,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (seoErr) throw new Error(`seo_settings seed failed: ${seoErr.message}`);

  // 2. Technology Categories
  const { error: catErr } = await supabase.from("technology_categories").upsert(
    technologyCategories.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      display_order: cat.displayOrder,
      is_published: cat.isPublished,
    })),
    { onConflict: "slug", ignoreDuplicates: true },
  );
  if (catErr) {
    throw new Error(`technology_categories seed failed: ${catErr.message}`);
  }

  const { data: dbCategories, error: catReadErr } = await supabase
    .from("technology_categories")
    .select("id, slug");
  if (catReadErr) {
    throw new Error(`Failed reading categories: ${catReadErr.message}`);
  }
  const categoryIdBySlug = new Map(
    (dbCategories ?? []).map((c) => [c.slug as string, c.id as string]),
  );

  // 3. Technologies
  const techRows = technologies
    .map((tech) => {
      const categoryId = categoryIdBySlug.get(tech.categorySlug);
      if (!categoryId) return null;
      return {
        category_id: categoryId,
        slug: tech.slug,
        name: tech.name,
        icon_key: tech.iconKey,
        display_order: tech.displayOrder,
        is_published: tech.isPublished,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  const { error: techErr } = await supabase
    .from("technologies")
    .upsert(techRows, { onConflict: "slug", ignoreDuplicates: true });
  if (techErr) throw new Error(`technologies seed failed: ${techErr.message}`);

  const { data: dbTechnologies, error: techReadErr } = await supabase
    .from("technologies")
    .select("id, name");
  if (techReadErr) {
    throw new Error(`Failed reading technologies: ${techReadErr.message}`);
  }
  const techIdByName = new Map(
    (dbTechnologies ?? []).map((t) => [(t.name as string).toLowerCase(), t.id as string]),
  );

  // 4. Experiences
  const { error: expErr } = await supabase.from("experiences").upsert(
    experiences.map((exp) => ({
      slug: exp.slug,
      company: exp.company,
      role: exp.role,
      start_date: exp.startDate,
      end_date: exp.endDate,
      is_current: exp.isCurrent,
      location: exp.location,
      summary: exp.summary,
      contributions: exp.contributions,
      display_order: exp.displayOrder,
      is_published: exp.isPublished,
    })),
    { onConflict: "slug", ignoreDuplicates: true },
  );
  if (expErr) throw new Error(`experiences seed failed: ${expErr.message}`);

  const { data: dbExperiences, error: expReadErr } = await supabase
    .from("experiences")
    .select("id, slug");
  if (expReadErr) {
    throw new Error(`Failed reading experiences: ${expReadErr.message}`);
  }
  const expIdBySlug = new Map(
    (dbExperiences ?? []).map((e) => [e.slug as string, e.id as string]),
  );

  // 5. Education
  const { error: eduErr } = await supabase.from("education").upsert(
    education.map((edu) => ({
      slug: edu.slug,
      degree: edu.degree,
      college: edu.college,
      university: edu.university,
      city: edu.city,
      graduation_date: edu.graduationDate,
      display_order: edu.displayOrder,
      is_published: edu.isPublished,
    })),
    { onConflict: "slug", ignoreDuplicates: true },
  );
  if (eduErr) throw new Error(`education seed failed: ${eduErr.message}`);

  // 6. Projects
  const projectRows = projects
    .map((proj) => {
      const experienceId = expIdBySlug.get(proj.employerSlug);
      if (!experienceId) return null;
      return {
        slug: proj.slug,
        title: proj.title,
        short_summary: proj.shortSummary,
        experience_id: experienceId,
        user_need: proj.userNeed,
        contribution: proj.contribution,
        engineering_decisions: proj.engineeringDecisions,
        outcomes: proj.outcomes,
        is_featured: proj.isFeatured,
        featured_order: proj.featuredOrder,
        display_order: proj.displayOrder,
        live_url: proj.liveUrl,
        repo_url: proj.repoUrl,
        status: proj.status,
        published_snapshot: proj,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  const { error: projErr } = await supabase
    .from("projects")
    .upsert(projectRows, { onConflict: "slug", ignoreDuplicates: true });
  if (projErr) throw new Error(`projects seed failed: ${projErr.message}`);

  const { data: dbProjects, error: projReadErr } = await supabase
    .from("projects")
    .select("id, slug");
  if (projReadErr) {
    throw new Error(`Failed reading projects: ${projReadErr.message}`);
  }
  const projectIdBySlug = new Map(
    (dbProjects ?? []).map((p) => [p.slug as string, p.id as string]),
  );

  // 7. Project-Technology join links
  const joinRows: Array<{ project_id: string; technology_id: string }> = [];
  for (const proj of projects) {
    const projectId = projectIdBySlug.get(proj.slug);
    if (!projectId) continue;
    for (const techName of proj.technologyNames) {
      const techId = techIdByName.get(techName.toLowerCase());
      if (techId) {
        joinRows.push({ project_id: projectId, technology_id: techId });
      }
    }
  }

  if (joinRows.length > 0) {
    const { error: joinErr } = await supabase
      .from("project_technologies")
      .upsert(joinRows, {
        onConflict: "project_id,technology_id",
        ignoreDuplicates: true,
      });
    if (joinErr) {
      throw new Error(`project_technologies seed failed: ${joinErr.message}`);
    }
  }

  // 8. Social Links
  const { error: socialErr } = await supabase.from("social_links").upsert(
    socialLinks.map((link) => ({
      slug: link.slug,
      platform: link.platform,
      label: link.label,
      url: link.url,
      display_order: link.displayOrder,
      is_published: link.isPublished,
    })),
    { onConflict: "slug", ignoreDuplicates: true },
  );
  if (socialErr) {
    throw new Error(`social_links seed failed: ${socialErr.message}`);
  }

  process.stdout.write("Portfolio seed completed idempotently.\n");
}

seed().catch((error: unknown) => {
  console.error("Seed error:", error);
  process.exit(1);
});
