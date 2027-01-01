"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  deleteCollectionRecordAction,
  reorderRecordAction,
  togglePublishFlagAction,
  upsertExperienceAction,
  type ActionResult,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { StatusBanner } from "@/components/admin/status-banner";
import type { Experience } from "@/lib/schemas/portfolio";

export function ExperienceManager({
  experiences,
}: {
  experiences: Array<Experience & { id: string }>;
}) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const run = (fn: () => Promise<ActionResult>) => {
    startTransition(async () => {
      setResult(await fn());
    });
  };

  return (
    <div className="space-y-8">
      <StatusBanner result={result} />

      <form
        action={(fd) => run(() => upsertExperienceAction(fd))}
        className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <h2 className="font-display text-lg font-semibold text-white">Add Experience</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            name="company"
            placeholder="Company"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="role"
            placeholder="Role"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="slug"
            placeholder="company-slug"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 font-mono text-sm text-white"
          />
          <input
            name="location"
            placeholder="Location (optional)"
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="startDate"
            placeholder="Start Date (e.g. March 2026)"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="endDate"
            placeholder="End Date (leave blank if current)"
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>
        <textarea
          name="summary"
          rows={2}
          placeholder="Summary"
          className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
        />
        <textarea
          name="contributions"
          rows={3}
          required
          placeholder="Contributions (one per line)"
          className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
        />
        <input type="hidden" name="displayOrder" value={experiences.length + 1} />
        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" name="isCurrent" className="h-4 w-4 accent-cyan-400" />
            <span>Current Role</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-200">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked
              className="h-4 w-4 accent-cyan-400"
            />
            <span>Published</span>
          </label>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300"
        >
          Add Experience
        </button>
      </form>

      <div className="space-y-4">
        {experiences.map((exp) => (
          <form
            key={exp.id}
            action={(fd) => run(() => upsertExperienceAction(fd))}
            className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-5"
          >
            <input type="hidden" name="id" value={exp.id} />
            <input type="hidden" name="slug" value={exp.slug} />
            <input type="hidden" name="displayOrder" value={exp.displayOrder} />

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  {exp.role} · {exp.company}
                </h3>
                <p className="font-mono text-xs text-slate-400">
                  {exp.startDate} to {exp.isCurrent ? "Present" : exp.endDate}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() => reorderRecordAction("experiences", exp.id, "up"))
                  }
                  aria-label="Move up"
                  className="rounded border border-white/15 p-1.5 text-slate-300"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() => reorderRecordAction("experiences", exp.id, "down"))
                  }
                  aria-label="Move down"
                  className="rounded border border-white/15 p-1.5 text-slate-300"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() =>
                      togglePublishFlagAction("experiences", exp.id, !exp.isPublished),
                    )
                  }
                  className="rounded-lg border border-white/15 px-3 py-1 font-mono text-xs text-slate-200"
                >
                  {exp.isPublished ? "Unpublish" : "Publish"}
                </button>
                <ConfirmDeleteButton
                  disabled={isPending}
                  onConfirm={() =>
                    run(() => deleteCollectionRecordAction("experiences", exp.id))
                  }
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="company"
                defaultValue={exp.company}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="role"
                defaultValue={exp.role}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="startDate"
                defaultValue={exp.startDate}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="endDate"
                defaultValue={exp.endDate ?? ""}
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="location"
                defaultValue={exp.location ?? ""}
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
            </div>

            <textarea
              name="summary"
              rows={2}
              defaultValue={exp.summary ?? ""}
              className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
            <textarea
              name="contributions"
              rows={4}
              defaultValue={exp.contributions.join("\n")}
              required
              className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-5">
                <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    name="isCurrent"
                    defaultChecked={exp.isCurrent}
                    className="h-4 w-4 accent-cyan-400"
                  />
                  <span>Current</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    name="isPublished"
                    defaultChecked={exp.isPublished}
                    className="h-4 w-4 accent-cyan-400"
                  />
                  <span>Published</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611]"
              >
                Save Changes
              </button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
