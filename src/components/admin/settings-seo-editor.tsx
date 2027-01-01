"use client";

import { useState, useTransition } from "react";
import {
  saveSeoSettingsAction,
  saveWebsiteSettingsAction,
  type ActionResult,
} from "@/app/admin/actions";
import { StatusBanner } from "@/components/admin/status-banner";
import type { SeoSettings, WebsiteSettings } from "@/lib/schemas/portfolio";

interface SettingsSeoEditorProps {
  websiteSettings: WebsiteSettings;
  seoSettings: SeoSettings;
}

const SECTION_KEYS = [
  { key: "home", label: "Home" },
  { key: "about", label: "About" },
  { key: "technologies", label: "Technologies" },
  { key: "experience", label: "Experience" },
  { key: "education", label: "Education" },
  { key: "projects", label: "Projects" },
  { key: "contact", label: "Contact" },
] as const;

export function SettingsSeoEditor({
  websiteSettings,
  seoSettings,
}: SettingsSeoEditorProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const handleSettings = (fd: FormData, intent: "draft" | "publish") => {
    fd.set("intent", intent);
    startTransition(async () => {
      setResult(await saveWebsiteSettingsAction(fd));
    });
  };

  const handleSeo = (fd: FormData, intent: "draft" | "publish") => {
    fd.set("intent", intent);
    startTransition(async () => {
      setResult(await saveSeoSettingsAction(fd));
    });
  };

  return (
    <div className="space-y-8">
      <StatusBanner result={result} />

      <form
        action={(fd) => handleSettings(fd, "draft")}
        className="space-y-5 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <h2 className="font-display border-b border-white/10 pb-3 text-lg font-semibold text-white">
          Website &amp; Section Visibility
        </h2>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Site Title
          </label>
          <input
            name="siteTitle"
            defaultValue={websiteSettings.siteTitle}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <input
          type="hidden"
          name="activeResumeUrl"
          defaultValue={websiteSettings.activeResumeUrl ?? ""}
        />
        <input
          type="hidden"
          name="activeResumeFileName"
          defaultValue={websiteSettings.activeResumeFileName ?? ""}
        />

        <div>
          <p className="font-mono text-xs text-slate-300 uppercase">
            Visible Navigation Sections
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SECTION_KEYS.map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#060611] px-3 py-2 text-sm text-slate-200"
              >
                <input
                  type="checkbox"
                  name={`vis_${item.key}`}
                  defaultChecked={websiteSettings.sectionVisibility[item.key]}
                  className="h-4 w-4 accent-cyan-400"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg border border-white/15 bg-[#060611] px-4 py-2 font-mono text-xs text-slate-200 hover:border-white/30 disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={isPending}
            formAction={(fd) => handleSettings(fd, "publish")}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300 disabled:opacity-50"
          >
            Publish Settings
          </button>
        </div>
      </form>

      <form
        action={(fd) => handleSeo(fd, "draft")}
        className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <h2 className="font-display border-b border-white/10 pb-3 text-lg font-semibold text-white">
          SEO Metadata
        </h2>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Meta Title
          </label>
          <input
            name="metaTitle"
            defaultValue={seoSettings.metaTitle}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Meta Description
          </label>
          <textarea
            name="metaDescription"
            rows={3}
            defaultValue={seoSettings.metaDescription}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Canonical URL (optional)
            </label>
            <input
              name="canonicalUrl"
              defaultValue={seoSettings.canonicalUrl ?? ""}
              placeholder="https://yashpansuriya.dev"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              OG Image URL (optional)
            </label>
            <input
              name="ogImageUrl"
              defaultValue={seoSettings.ogImageUrl ?? ""}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Keywords (comma-separated)
          </label>
          <input
            name="keywords"
            defaultValue={seoSettings.keywords.join(", ")}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg border border-white/15 bg-[#060611] px-4 py-2 font-mono text-xs text-slate-200 hover:border-white/30 disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={isPending}
            formAction={(fd) => handleSeo(fd, "publish")}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300 disabled:opacity-50"
          >
            Publish SEO
          </button>
        </div>
      </form>
    </div>
  );
}
