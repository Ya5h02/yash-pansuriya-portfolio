"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Cpu,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";
import { logoutAdminAction } from "@/app/admin/actions";
import { YpMonogram } from "@/components/layout/yp-monogram";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Profile & Hero", icon: User },
  { href: "/admin/about", label: "About", icon: FileText },
  { href: "/admin/technologies", label: "Technologies", icon: Cpu },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/media", label: "Résumé & Links", icon: FileText },
  { href: "/admin/contact-messages", label: "Inbox", icon: Inbox },
  { href: "/admin/settings", label: "Settings & SEO", icon: Settings },
] as const;

interface AdminShellProps {
  children: ReactNode;
  ownerEmail: string | null;
  unreadCount?: number;
}

export function AdminShell({ children, ownerEmail, unreadCount = 0 }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <YpMonogram className="h-8 w-8" />
          <div>
            <p className="font-display text-sm font-semibold text-white">
              Portfolio Admin
            </p>
            {ownerEmail ? (
              <p className="truncate font-mono text-[11px] text-slate-400">
                {ownerEmail}
              </p>
            ) : null}
          </div>
        </div>

        <nav aria-label="Admin navigation" className="mt-4 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-[42px] items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-cyan-400/15 font-medium text-cyan-200"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.href === "/admin/contact-messages" && unreadCount > 0 ? (
                  <span className="rounded-full bg-cyan-400 px-2 py-0.5 font-mono text-[10px] font-bold text-[#060611]">
                    {unreadCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <Link
          href="/admin/preview"
          className="flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-3 py-2 font-mono text-xs text-cyan-200 hover:bg-cyan-400/20"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>Draft Preview</span>
        </Link>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-rose-400/40 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0b0d1e] px-4 py-3 lg:hidden">
        <span className="font-display text-base font-semibold text-white">
          Portfolio Admin
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle admin menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#060611] text-slate-200"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen ? (
        <aside className="border-b border-white/10 bg-[#0b0d1e] p-4 lg:hidden">
          {navContent}
        </aside>
      ) : null}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0b0d1e]/90 p-5 lg:block">
        {navContent}
      </aside>

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">{children}</main>
    </div>
  );
}
