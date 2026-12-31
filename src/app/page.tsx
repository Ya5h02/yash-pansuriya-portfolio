import Link from "next/link";
import { ArrowDownRight, Mail, MapPin } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { HeroWebSocketDemo } from "@/components/portfolio/hero-websocket-demo";
import { portfolioSeedData } from "@/lib/data/portfolio-seed";

export default function HomePage() {
  const { profile, hero, socialLinks, websiteSettings } = portfolioSeedData;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <section
        id="home"
        className="grid min-h-[calc(100vh-4rem)] items-center gap-12 py-16 lg:grid-cols-12 lg:gap-10 lg:py-24"
      >
        <Reveal className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#0b0d1e] px-3 py-1 font-mono text-xs text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              {profile.availabilityStatus}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
              {profile.location}
            </span>
          </div>

          <h1 className="font-display mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {profile.name}
          </h1>

          <p className="mt-3 font-mono text-sm text-cyan-300 sm:text-base">
            {profile.title} · {profile.subtitle} · {profile.yearsExperience}
          </p>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-200 sm:text-xl">
            {hero.headline}
          </p>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-400">
            {hero.supportingLine}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="#projects"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#060611] transition-colors hover:bg-cyan-300"
            >
              <span>{hero.primaryCtaLabel}</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="#contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#0b0d1e] px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{hero.secondaryCtaLabel}</span>
            </Link>

            {websiteSettings.activeResumeUrl ? (
              <a
                href={websiteSettings.activeResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              >
                {hero.resumeCtaLabel}
              </a>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-400">
            {socialLinks
              .filter((link) => link.isPublished)
              .map((link) => (
                <a
                  key={link.slug}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-slate-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-cyan-300 hover:decoration-cyan-300"
                >
                  {link.label}
                </a>
              ))}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-5">
          <HeroWebSocketDemo
            demoLabel={hero.demoLabel}
            sampleQuestion={hero.demoSampleQuestion}
            projectSlug={hero.demoProjectSlug}
          />
        </Reveal>
      </section>
    </main>
  );
}
