import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { CursorGlow } from "@/components/layout/cursor-glow";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { getPublicPortfolioData } from "@/lib/services/portfolio-service";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { seoSettings, profile } = await getPublicPortfolioData();
  const baseUrl =
    seoSettings.canonicalUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000";

  const ogImages = seoSettings.ogImageUrl
    ? [{ url: seoSettings.ogImageUrl }]
    : profile.avatarUrl
      ? [{ url: profile.avatarUrl }]
      : undefined;

  return {
    metadataBase: new URL(baseUrl),
    title: seoSettings.metaTitle,
    description: seoSettings.metaDescription,
    keywords: seoSettings.keywords,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      title: seoSettings.metaTitle,
      description: seoSettings.metaDescription,
      url: "/",
      siteName: profile.name,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: seoSettings.metaTitle,
      description: seoSettings.metaDescription,
      images: ogImages,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { profile, socialLinks, websiteSettings } = await getPublicPortfolioData();

  return (
    <html
      lang="en"
      className={`dark ${GeistSans.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body className="relative min-h-screen bg-[#060611] text-[#f4f6fb] antialiased">
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#0b0d1e] focus:px-4 focus:py-2 focus:text-sm focus:text-cyan-300 focus:ring-2 focus:ring-cyan-400"
        >
          Skip to main content
        </a>
        <AmbientBackground />
        <CursorGlow />
        <Navbar sectionVisibility={websiteSettings.sectionVisibility} />
        <div className="relative z-10">{children}</div>
        <Footer
          name={profile.name}
          location={profile.location}
          email={profile.email}
          socialLinks={socialLinks}
        />
        <ScrollToTop />
      </body>
    </html>
  );
}
