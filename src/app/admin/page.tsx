import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminDashboardData } from "@/lib/services/admin-service";
import { requireAdminSession } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await requireAdminSession();
  const data = await getAdminDashboardData();

  const unreadCount = data.contactMessages.filter((m) => m.status === "unread").length;
  const publishedProjectsCount = data.projects.filter(
    (p) => p.status === "published",
  ).length;

  const cards = [
    {
      label: "Projects",
      value: `${publishedProjectsCount} / ${data.projects.length}`,
      detail: "Published vs total",
      href: "/admin/projects",
    },
    {
      label: "Experiences",
      value: String(data.experiences.length),
      detail: "Timeline roles",
      href: "/admin/experience",
    },
    {
      label: "Technologies",
      value: String(data.technologies.length),
      detail: `${data.technologyCategories.length} categories`,
      href: "/admin/technologies",
    },
    {
      label: "Unread Messages",
      value: String(unreadCount),
      detail: `${data.contactMessages.length} total inbox`,
      href: "/admin/contact-messages",
    },
  ];

  return (
    <AdminShell ownerEmail={session.email} unreadCount={unreadCount}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="font-mono text-xs tracking-wider text-cyan-300 uppercase">
            Dashboard
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Portfolio Control Center
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/preview"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 font-mono text-xs text-cyan-200 hover:bg-cyan-400/20"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Preview Draft</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#0b0d1e] px-4 py-2 font-mono text-xs text-slate-200 hover:border-white/30"
          >
            <span>Open Live Site</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-5 transition-colors hover:border-cyan-400/40"
          >
            <p className="font-mono text-xs text-slate-400 uppercase">{card.label}</p>
            <p className="font-display mt-2 text-3xl font-bold text-white">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-cyan-300">{card.detail}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-6">
        <h2 className="font-display text-lg font-semibold text-white">Publish Status</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: "Profile", status: data.profile.status },
            { name: "Hero", status: data.hero.status },
            { name: "About", status: data.about.status },
          ].map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060611] px-4 py-3"
            >
              <span className="text-sm text-slate-200">{item.name}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                  item.status === "published"
                    ? "bg-cyan-400/15 text-cyan-300"
                    : "bg-amber-400/15 text-amber-300"
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
