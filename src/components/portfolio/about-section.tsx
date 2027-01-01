import { Globe, Languages } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/portfolio/section-heading";
import type { AboutContent, Profile } from "@/lib/schemas/portfolio";

interface AboutSectionProps {
  about: AboutContent;
  profile: Profile;
}

export function AboutSection({ about, profile }: AboutSectionProps) {
  return (
    <section id="about" className="border-t border-white/10 py-20 lg:py-24">
      <Reveal>
        <SectionHeading
          eyebrow="01 / About"
          title="Engineering across web, mobile, and AI systems"
        />

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            {about.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="text-base leading-relaxed text-slate-300 sm:text-lg"
              >
                {paragraph}
              </p>
            ))}

            <div className="pt-2">
              <h3 className="font-mono text-xs tracking-wider text-slate-400 uppercase">
                Engineering Focus
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {about.engineeringInterests.map((interest) => (
                  <li
                    key={interest}
                    className="rounded-md border border-white/10 bg-[#0b0d1e] px-3 py-1.5 font-mono text-xs text-slate-200"
                  >
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-5">
              <div className="flex items-center gap-2 text-cyan-300">
                <Globe className="h-4 w-4" aria-hidden="true" />
                <h3 className="font-mono text-xs tracking-wider uppercase">
                  Capabilities &amp; Services
                </h3>
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-300 sm:grid-cols-2 lg:grid-cols-1">
                {about.services.map((service) => (
                  <li key={service} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-5">
              <div className="flex items-center gap-2 text-cyan-300">
                <Languages className="h-4 w-4" aria-hidden="true" />
                <h3 className="font-mono text-xs tracking-wider uppercase">Languages</h3>
              </div>
              <p className="mt-3 text-sm text-slate-200">
                {profile.languages.join(", ")}
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
