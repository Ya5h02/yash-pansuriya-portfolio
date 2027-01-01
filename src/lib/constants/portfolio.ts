export const SITE_NAME = "Yash Pansuriya";
export const SITE_TITLE = "Yash Pansuriya | Software Development Engineer II";

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_RESUME_SIZE = 10 * 1024 * 1024; // 10 MB
export const DEFAULT_PAGE_SIZE = 20;

export const SUPPORTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const SUPPORTED_RESUME_TYPES = ["application/pdf"] as const;

export const PUBLIC_NAV_SECTIONS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "about", label: "About", href: "#about" },
  { id: "technologies", label: "Technologies", href: "#technologies" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "education", label: "Education", href: "#education" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

export const RESPONSIVE_VIEWPORT_WIDTHS = [
  320, 375, 390, 425, 768, 1024, 1280, 1440, 1920,
] as const;
