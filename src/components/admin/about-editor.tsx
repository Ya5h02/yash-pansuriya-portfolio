"use client";

import { useState, useTransition } from "react";
import { saveAboutAction, type ActionResult } from "@/app/admin/actions";
import { StatusBanner } from "@/components/admin/status-banner";
import type { AboutContent } from "@/lib/schemas/portfolio";

export function AboutEditor({ about }: { about: AboutContent }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const handleSubmit = (formData: FormData, intent: "draft" | "publish") => {
    formData.set("intent", intent);
    startTransition(async () => {
      setResult(await saveAboutAction(formData));
    });
  };

  return (
    <div className="space-y-6">
      <StatusBanner result={result} />

      <form
        action={(fd) => handleSubmit(fd, "draft")}
        className="space-y-5 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-white">About Content</h2>
          <span className="font-mono text-xs text-slate-400">Status: {about.status}</span>
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Paragraphs (one per line)
          </label>
          <textarea
            name="paragraphs"
            rows={6}
            defaultValue={about.paragraphs.join("\n")}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Engineering Interests (comma-separated)
          </label>
          <input
            name="engineeringInterests"
            defaultValue={about.engineeringInterests.join(", ")}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Services (comma-separated)
          </label>
          <input
            name="services"
            defaultValue={about.services.join(", ")}
            required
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
            formAction={(fd) => handleSubmit(fd, "publish")}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300 disabled:opacity-50"
          >
            Publish About
          </button>
        </div>
      </form>
    </div>
  );
}
