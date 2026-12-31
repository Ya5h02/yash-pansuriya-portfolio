"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Blocks,
  BookOpen,
  Bot,
  Box,
  Brain,
  Bug,
  Building,
  CheckCircle2,
  Code2,
  Component,
  Container,
  Cpu,
  CreditCard,
  Database,
  FileCode,
  FileText,
  Flame,
  FolderTree,
  Gauge,
  GitBranch,
  Globe,
  HardDrive,
  Kanban,
  Key,
  Layers,
  Layout,
  LifeBuoy,
  Link2,
  ListChecks,
  ListOrdered,
  Lock,
  MessageCircle,
  MessageSquare,
  Network,
  Palette,
  Play,
  Plug,
  Radio,
  RefreshCw,
  Repeat,
  Search,
  Send,
  Server,
  Shield,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Table,
  Terminal,
  Truck,
  Users,
  Wind,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/portfolio/section-heading";
import type { Project, Technology, TechnologyCategory } from "@/lib/schemas/portfolio";

const ICON_MAP: Record<string, LucideIcon> = {
  activity: Activity,
  "arrow-left-right": RefreshCw,
  atom: Sparkles,
  "bar-chart": Activity,
  bell: Bell,
  blocks: Blocks,
  "book-open": BookOpen,
  bot: Bot,
  boxes: Box,
  brain: Brain,
  bug: Bug,
  building: Building,
  "check-circle": CheckCircle2,
  code: Code2,
  component: Component,
  container: Container,
  cpu: Cpu,
  "credit-card": CreditCard,
  database: Database,
  "file-code": FileCode,
  "file-text": FileText,
  flame: Flame,
  "folder-tree": FolderTree,
  gauge: Gauge,
  "git-branch": GitBranch,
  globe: Globe,
  "hard-drive": HardDrive,
  kanban: Kanban,
  key: Key,
  layers: Layers,
  layout: Layout,
  "life-buoy": LifeBuoy,
  link: Link2,
  "list-checks": ListChecks,
  "list-ordered": ListOrdered,
  lock: Lock,
  "message-circle": MessageCircle,
  "message-square": MessageSquare,
  network: Network,
  palette: Palette,
  play: Play,
  plug: Plug,
  radio: Radio,
  "refresh-cw": RefreshCw,
  repeat: Repeat,
  search: Search,
  send: Send,
  server: Server,
  shield: Shield,
  "shopping-bag": ShoppingBag,
  smartphone: Smartphone,
  sparkles: Sparkles,
  store: Store,
  table: Table,
  terminal: Terminal,
  truck: Truck,
  users: Users,
  wind: Wind,
  workflow: Workflow,
  zap: Zap,
};

interface TechnologiesSectionProps {
  categories: TechnologyCategory[];
  technologies: Technology[];
  projects: Project[];
}

export function TechnologiesSection({
  categories,
  technologies,
  projects,
}: TechnologiesSectionProps) {
  const publishedCategories = useMemo(
    () =>
      categories
        .filter((cat) => cat.isPublished)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [categories],
  );

  const [selectedCategory, setSelectedCategory] = useState<string>(
    publishedCategories[0]?.slug ?? "all",
  );

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === "published"),
    [projects],
  );

  const publishedTechnologies = useMemo(
    () => technologies.filter((t) => t.isPublished),
    [technologies],
  );

  const marqueeItems = useMemo(
    () => publishedTechnologies.slice(0, 20),
    [publishedTechnologies],
  );

  const projectsByTechName = useMemo(() => {
    const map = new Map<string, Project[]>();
    for (const project of publishedProjects) {
      for (const techName of project.technologyNames) {
        const key = techName.toLowerCase();
        const existing = map.get(key) ?? [];
        existing.push(project);
        map.set(key, existing);
      }
    }
    return map;
  }, [publishedProjects]);

  const visibleCategories = useMemo(() => {
    if (selectedCategory === "all") {
      return publishedCategories;
    }
    return publishedCategories.filter((cat) => cat.slug === selectedCategory);
  }, [publishedCategories, selectedCategory]);

  return (
    <section id="technologies" className="border-t border-white/10 py-20 lg:py-24">
      <Reveal>
        <SectionHeading
          eyebrow="02 / Technologies"
          title="Tools and systems used in production"
          description="Filter by domain to inspect my core stack and jump directly to the projects where each technology was applied."
        />

        {/* Kinetic horizontal tech stack marquee */}
        <div
          aria-hidden="true"
          className="group/marquee relative mt-10 overflow-hidden py-2"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#060611] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#060611] to-transparent" />

          <div className="animate-tech-marquee flex w-max gap-3.5">
            {[...marqueeItems, ...marqueeItems].map((tech, index) => {
              const Icon = ICON_MAP[tech.iconKey] ?? Code2;
              return (
                <div
                  key={`${tech.slug}-${index}`}
                  className="flex h-20 w-28 shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0b0d1e]/90 px-3 text-center transition-colors hover:border-cyan-400/40"
                >
                  <Icon className="h-5 w-5 text-cyan-400" />
                  <span className="w-full truncate font-mono text-[11px] text-slate-200">
                    {tech.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter technologies by category"
          className="mt-10 flex flex-wrap justify-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-colors ${
              selectedCategory === "all"
                ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                : "border-white/10 bg-[#0b0d1e] text-slate-300 hover:border-white/25 hover:text-white"
            }`}
          >
            All ({publishedCategories.length})
          </button>

          {publishedCategories.map((category) => {
            const isSelected = selectedCategory === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category.slug)}
                className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  isSelected
                    ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                    : "border-white/10 bg-[#0b0d1e] text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>

        <div
          className={`mt-10 grid gap-5 ${
            visibleCategories.length > 1 ? "md:grid-cols-2" : "mx-auto max-w-4xl"
          }`}
        >
          {visibleCategories.map((category) => {
            const items = publishedTechnologies
              .filter((tech) => tech.categorySlug === category.slug)
              .sort((a, b) => a.displayOrder - b.displayOrder);

            return (
              <div
                key={category.slug}
                className="relative rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-5 transition-colors duration-300 hover:border-cyan-400/35"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-xl border-t-2 border-l-2 border-cyan-400/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 rounded-br-xl border-r-2 border-b-2 border-violet-400/55"
                />

                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-display text-base font-semibold text-white">
                    {category.name}
                  </h3>
                  <span className="font-mono text-[11px] text-slate-400">
                    {items.length} tools
                  </span>
                </div>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {items.map((tech) => {
                    const Icon = ICON_MAP[tech.iconKey] ?? Code2;
                    const relatedProjects =
                      projectsByTechName.get(tech.name.toLowerCase()) ?? [];
                    const primaryProject = relatedProjects[0];

                    return (
                      <li key={tech.slug}>
                        {primaryProject ? (
                          <Link
                            href={`/projects/${primaryProject.slug}`}
                            title={`Used in ${primaryProject.title}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/25 bg-[#060611] px-3 py-1.5 text-xs text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/60 hover:text-cyan-300"
                          >
                            <Icon
                              className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                              aria-hidden="true"
                            />
                            <span>{tech.name}</span>
                            <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-cyan-300/80">
                              {relatedProjects.length > 1
                                ? `${relatedProjects.length}`
                                : ""}
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </span>
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#060611] px-3 py-1.5 text-xs text-slate-300">
                            <Icon
                              className="h-3.5 w-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span>{tech.name}</span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
