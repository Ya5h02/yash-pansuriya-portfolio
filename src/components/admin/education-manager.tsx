"use client";

import { useState, useTransition } from "react";
import {
  deleteCollectionRecordAction,
  togglePublishFlagAction,
  upsertEducationAction,
  type ActionResult,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { StatusBanner } from "@/components/admin/status-banner";
import type { Education } from "@/lib/schemas/portfolio";

export function EducationManager({
  education,
}: {
  education: Array<Education & { id: string }>;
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
        action={(fd) => run(() => upsertEducationAction(fd))}
        className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <h2 className="font-display text-lg font-semibold text-white">Add Education</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            name="degree"
            placeholder="Degree"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="slug"
            placeholder="education-slug"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 font-mono text-sm text-white"
          />
          <input
            name="college"
            placeholder="College"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="university"
            placeholder="University"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="city"
            placeholder="City"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="graduationDate"
            placeholder="Graduation Date (e.g. March 2023)"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>
        <input type="hidden" name="displayOrder" value={education.length + 1} />
        <label className="inline-flex items-center gap-2 text-sm text-slate-200">
          <input
            type="checkbox"
            name="isPublished"
            defaultChecked
            className="h-4 w-4 accent-cyan-400"
          />
          <span>Published</span>
        </label>
        <div>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611]"
          >
            Add Education
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {education.map((edu) => (
          <form
            key={edu.id}
            action={(fd) => run(() => upsertEducationAction(fd))}
            className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-5"
          >
            <input type="hidden" name="id" value={edu.id} />
            <input type="hidden" name="slug" value={edu.slug} />
            <input type="hidden" name="displayOrder" value={edu.displayOrder} />

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <h3 className="font-display text-base font-semibold text-white">
                {edu.degree}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() =>
                      togglePublishFlagAction("education", edu.id, !edu.isPublished),
                    )
                  }
                  className="rounded-lg border border-white/15 px-3 py-1 font-mono text-xs text-slate-200"
                >
                  {edu.isPublished ? "Unpublish" : "Publish"}
                </button>
                <ConfirmDeleteButton
                  disabled={isPending}
                  onConfirm={() =>
                    run(() => deleteCollectionRecordAction("education", edu.id))
                  }
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="degree"
                defaultValue={edu.degree}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="graduationDate"
                defaultValue={edu.graduationDate}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="college"
                defaultValue={edu.college}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="university"
                defaultValue={edu.university}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <input
                name="city"
                defaultValue={edu.city}
                required
                className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={edu.isPublished}
                  className="h-4 w-4 accent-cyan-400"
                />
                <span>Published</span>
              </label>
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
