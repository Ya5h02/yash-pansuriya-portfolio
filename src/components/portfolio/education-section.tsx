import { GraduationCap } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/portfolio/section-heading";
import type { Education } from "@/lib/schemas/portfolio";

interface EducationSectionProps {
  education: Education[];
}

export function EducationSection({ education }: EducationSectionProps) {
  const publishedEducation = education
    .filter((item) => item.isPublished)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section id="education" className="border-t border-white/10 py-20 lg:py-24">
      <Reveal>
        <SectionHeading eyebrow="04 / Education" title="Academic background" />

        <div className="mx-auto mt-10 max-w-4xl space-y-6">
          {publishedEducation.map((item) => (
            <article
              key={item.slug}
              className="relative rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-6 transition-colors duration-300 hover:border-cyan-400/35 sm:p-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-3 w-3 rounded-tl-xl border-t-2 border-l-2 border-cyan-400/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 rounded-br-xl border-r-2 border-b-2 border-violet-400/60"
              />

              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-2.5 text-cyan-300">
                  <GraduationCap className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="font-mono text-xs uppercase">Degree</span>
                </div>
                <span className="rounded-full border border-white/10 bg-[#060611] px-3 py-1 font-mono text-xs text-slate-300">
                  Graduated {item.graduationDate}
                </span>
              </div>

              <h3 className="font-display mt-4 text-xl font-semibold text-white sm:text-2xl">
                {item.degree}
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-200 sm:text-base">
                {item.college}
              </p>
              <p className="mt-1 text-sm text-slate-400">{item.university}</p>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
