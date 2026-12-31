import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(SLUG_REGEX, "Slug must be lowercase kebab-case");

export const safeUrlSchema = z
  .string()
  .min(1)
  .refine(
    (value) =>
      value.startsWith("https://") ||
      value.startsWith("http://") ||
      value.startsWith("/"),
    "URL must start with https://, http://, or /",
  );

export const publishStatusSchema = z.enum(["draft", "published"]);

export const profileSchema = z.object({
  name: z.string().min(1).max(120),
  title: z.string().min(1).max(160),
  subtitle: z.string().min(1).max(160),
  headline: z.string().min(1).max(320),
  location: z.string().min(1).max(120),
  yearsExperience: z.string().min(1).max(60),
  email: z.string().email(),
  phone: z.string().nullable(),
  pronouns: z.string().min(1).max(40).nullable(),
  languages: z.array(z.string().min(1)).min(1),
  openToOpportunities: z.boolean(),
  availabilityStatus: z.string().min(1).max(120),
  avatarUrl: safeUrlSchema.nullable(),
  status: publishStatusSchema,
});

export const heroContentSchema = z.object({
  headline: z.string().min(1).max(240),
  supportingLine: z.string().min(1).max(360),
  primaryCtaLabel: z.string().min(1).max(60),
  secondaryCtaLabel: z.string().min(1).max(60),
  resumeCtaLabel: z.string().min(1).max(60),
  demoLabel: z.string().min(1).max(100),
  demoSampleQuestion: z.string().min(1).max(200),
  demoProjectSlug: slugSchema,
  status: publishStatusSchema,
});

export const aboutContentSchema = z.object({
  paragraphs: z.array(z.string().min(1)).min(1),
  engineeringInterests: z.array(z.string().min(1)).min(1),
  services: z.array(z.string().min(1)).min(1),
  status: publishStatusSchema,
});

export const technologyCategorySchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  displayOrder: z.number().int().nonnegative(),
  isPublished: z.boolean(),
});

export const technologySchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  categorySlug: slugSchema,
  iconKey: z.string().min(1).max(80),
  displayOrder: z.number().int().nonnegative(),
  isPublished: z.boolean(),
});

export const experienceSchema = z.object({
  slug: slugSchema,
  company: z.string().min(1).max(160),
  role: z.string().min(1).max(160),
  startDate: z.string().min(1).max(60),
  endDate: z.string().min(1).max(60).nullable(),
  isCurrent: z.boolean(),
  location: z.string().min(1).max(120).nullable(),
  summary: z.string().min(1).max(500).nullable(),
  contributions: z.array(z.string().min(1)).min(1),
  displayOrder: z.number().int().nonnegative(),
  isPublished: z.boolean(),
});

export const educationSchema = z.object({
  slug: slugSchema,
  degree: z.string().min(1).max(200),
  college: z.string().min(1).max(240),
  university: z.string().min(1).max(240),
  city: z.string().min(1).max(120),
  graduationDate: z.string().min(1).max(60),
  displayOrder: z.number().int().nonnegative(),
  isPublished: z.boolean(),
});

export const projectMediaSchema = z.object({
  id: z.string().min(1),
  storagePath: z.string().min(1),
  publicUrl: safeUrlSchema,
  altText: z.string().min(1).max(240),
  caption: z.string().max(240).nullable(),
  displayOrder: z.number().int().nonnegative(),
  isCover: z.boolean(),
});

export const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1).max(160),
  shortSummary: z.string().min(1).max(400),
  employerSlug: slugSchema,
  userNeed: z.string().min(1).max(600),
  contribution: z.string().min(1).max(1200),
  engineeringDecisions: z.array(z.string().min(1)).min(1),
  outcomes: z.array(z.string().min(1)).min(1),
  technologyNames: z.array(z.string().min(1)).min(1),
  isFeatured: z.boolean(),
  featuredOrder: z.number().int().positive().nullable(),
  displayOrder: z.number().int().nonnegative(),
  liveUrl: safeUrlSchema.nullable(),
  repoUrl: safeUrlSchema.nullable(),
  media: z.array(projectMediaSchema),
  status: publishStatusSchema,
});

export const socialLinkSchema = z.object({
  slug: slugSchema,
  platform: z.string().min(1).max(60),
  label: z.string().min(1).max(80),
  url: safeUrlSchema,
  displayOrder: z.number().int().nonnegative(),
  isPublished: z.boolean(),
});

export const websiteSettingsSchema = z.object({
  siteTitle: z.string().min(1).max(120),
  activeResumeUrl: safeUrlSchema.nullable(),
  activeResumeFileName: z.string().min(1).max(200).nullable(),
  sectionVisibility: z.object({
    home: z.boolean(),
    about: z.boolean(),
    technologies: z.boolean(),
    experience: z.boolean(),
    education: z.boolean(),
    projects: z.boolean(),
    contact: z.boolean(),
  }),
});

export const seoSettingsSchema = z.object({
  metaTitle: z.string().min(1).max(120),
  metaDescription: z.string().min(1).max(320),
  ogImageUrl: safeUrlSchema.nullable(),
  canonicalUrl: safeUrlSchema.nullable(),
  keywords: z.array(z.string().min(1)),
});

export const contactMessageInputSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please enter a message of at least 10 characters")
    .max(2000),
  website: z.string().max(0).optional(), // Honeypot field
});

export const portfolioSeedSchema = z.object({
  profile: profileSchema,
  hero: heroContentSchema,
  about: aboutContentSchema,
  technologyCategories: z.array(technologyCategorySchema).min(1),
  technologies: z.array(technologySchema).min(1),
  experiences: z.array(experienceSchema).min(1),
  education: z.array(educationSchema).min(1),
  projects: z.array(projectSchema).min(1),
  socialLinks: z.array(socialLinkSchema),
  websiteSettings: websiteSettingsSchema,
  seoSettings: seoSettingsSchema,
});

export type Profile = z.infer<typeof profileSchema>;
export type HeroContent = z.infer<typeof heroContentSchema>;
export type AboutContent = z.infer<typeof aboutContentSchema>;
export type TechnologyCategory = z.infer<typeof technologyCategorySchema>;
export type Technology = z.infer<typeof technologySchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type ProjectMedia = z.infer<typeof projectMediaSchema>;
export type Project = z.infer<typeof projectSchema>;
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type WebsiteSettings = z.infer<typeof websiteSettingsSchema>;
export type SeoSettings = z.infer<typeof seoSettingsSchema>;
export type ContactMessageInput = z.infer<typeof contactMessageInputSchema>;
export type PortfolioSeedData = z.infer<typeof portfolioSeedSchema>;
