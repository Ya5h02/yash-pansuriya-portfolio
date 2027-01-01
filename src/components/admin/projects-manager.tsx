"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  deleteCollectionRecordAction,
  deleteProjectMediaAction,
  reorderRecordAction,
  uploadProjectMediaAction,
  upsertProjectAction,
  type ActionResult,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { StatusBanner } from "@/components/admin/status-banner";
import type { Experience } from "@/lib/schemas/portfolio";
import type { AdminProjectRecord } from "@/lib/services/admin-service";

interface ProjectsManagerProps {
  projects: AdminProjectRecord[];
  experiences: Array<Experience & { id: string }>;
}

export function ProjectsManager({ projects, experiences }: ProjectsManagerProps) {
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

      {/* Create New Project */}
      <form
        action={(fd) => {
          fd.set("intent", "draft");
          const expId = String(fd.get("experienceId") ?? "");
          const exp = experiences.find((e) => e.id === expId);
          if (exp) fd.set("employerSlug", exp.slug);
          run(() => upsertProjectAction(fd));
        }}
        className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <h2 className="font-display text-lg font-semibold text-white">Add Project</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            name="title"
            placeholder="Project title"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="slug"
            placeholder="project-slug"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 font-mono text-sm text-white"
          />
          <select
            name="experienceId"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          >
            {experiences.map((exp) => (
              <option key={exp.id} value={exp.id}>
                {exp.company}
              </option>
            ))}
          </select>
        </div>

        <input
          name="shortSummary"
          placeholder="Short summary"
          required
          className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
        />
        <textarea
          name="userNeed"
          rows={2}
          placeholder="User need & context"
          required
          className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
        />
        <textarea
          name="contribution"
          rows={2}
          placeholder="Your responsibilities & contribution"
          required
          className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <textarea
            name="engineeringDecisions"
            rows={2}
            placeholder="Engineering decisions (one per line)"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <textarea
            name="outcomes"
            rows={2}
            placeholder="Outcomes (one per line)"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>
        <input
          name="technologyNames"
          placeholder="Technologies (comma-separated, e.g. Next.js, TypeScript)"
          required
          className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
        />
        <input type="hidden" name="displayOrder" value={projects.length + 1} />

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg border border-white/15 bg-[#060611] px-4 py-2 font-mono text-xs text-slate-200"
          >
            Save as Draft
          </button>
          <button
            type="submit"
            disabled={isPending}
            formAction={(fd) => {
              fd.set("intent", "publish");
              const expId = String(fd.get("experienceId") ?? "");
              const exp = experiences.find((e) => e.id === expId);
              if (exp) fd.set("employerSlug", exp.slug);
              run(() => upsertProjectAction(fd));
            }}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611]"
          >
            Create &amp; Publish
          </button>
        </div>
      </form>

      {/* Existing Projects */}
      <div className="space-y-6">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="space-y-5 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {proj.title}
                </h3>
                <p className="font-mono text-xs text-slate-400">
                  /{proj.slug} · Status: {proj.status}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() => reorderRecordAction("projects", proj.id, "up"))
                  }
                  aria-label="Move project up"
                  className="rounded border border-white/15 p-1.5 text-slate-300"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() => reorderRecordAction("projects", proj.id, "down"))
                  }
                  aria-label="Move project down"
                  className="rounded border border-white/15 p-1.5 text-slate-300"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <ConfirmDeleteButton
                  disabled={isPending}
                  onConfirm={() =>
                    run(() => deleteCollectionRecordAction("projects", proj.id))
                  }
                />
              </div>
            </div>

            <form
              action={(fd) => {
                fd.set("intent", "draft");
                const expId = String(fd.get("experienceId") ?? "");
                const exp = experiences.find((e) => e.id === expId);
                if (exp) fd.set("employerSlug", exp.slug);
                run(() => upsertProjectAction(fd));
              }}
              className="space-y-3"
            >
              <input type="hidden" name="id" value={proj.id} />
              <input type="hidden" name="slug" value={proj.slug} />
              <input type="hidden" name="displayOrder" value={proj.displayOrder} />

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  name="title"
                  defaultValue={proj.title}
                  required
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
                />
                <select
                  name="experienceId"
                  defaultValue={proj.experienceId}
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
                >
                  {experiences.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.company}
                    </option>
                  ))}
                </select>
              </div>

              <input
                name="shortSummary"
                defaultValue={proj.shortSummary}
                required
                className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <textarea
                name="userNeed"
                rows={2}
                defaultValue={proj.userNeed}
                required
                className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />
              <textarea
                name="contribution"
                rows={2}
                defaultValue={proj.contribution}
                required
                className="w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <textarea
                  name="engineeringDecisions"
                  rows={3}
                  defaultValue={proj.engineeringDecisions.join("\n")}
                  required
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
                />
                <textarea
                  name="outcomes"
                  rows={3}
                  defaultValue={proj.outcomes.join("\n")}
                  required
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  name="technologyNames"
                  defaultValue={proj.technologyNames.join(", ")}
                  required
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white sm:col-span-2"
                />
                <input
                  name="featuredOrder"
                  type="number"
                  defaultValue={proj.featuredOrder ?? ""}
                  placeholder="Featured order"
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  name="liveUrl"
                  defaultValue={proj.liveUrl ?? ""}
                  placeholder="Live URL (https://...)"
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
                />
                <input
                  name="repoUrl"
                  defaultValue={proj.repoUrl ?? ""}
                  placeholder="GitHub URL (https://...)"
                  className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  name="isFeatured"
                  defaultChecked={proj.isFeatured}
                  className="h-4 w-4 accent-cyan-400"
                />
                <span>Featured project</span>
              </label>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg border border-white/15 bg-[#060611] px-4 py-2 font-mono text-xs text-slate-200"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  formAction={(fd) => {
                    fd.set("intent", "publish");
                    const expId = String(fd.get("experienceId") ?? "");
                    const exp = experiences.find((e) => e.id === expId);
                    if (exp) fd.set("employerSlug", exp.slug);
                    run(() => upsertProjectAction(fd));
                  }}
                  className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611]"
                >
                  Publish Project
                </button>
              </div>
            </form>

            {/* Project Media Gallery */}
            <div className="border-t border-white/10 pt-4">
              <p className="font-mono text-xs text-slate-400 uppercase">
                Media Gallery ({proj.media.length})
              </p>

              {proj.media.length > 0 ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {proj.media.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border border-white/10 bg-[#060611] p-2"
                    >
                      <div className="relative aspect-video overflow-hidden rounded">
                        <Image
                          src={m.publicUrl}
                          alt={m.altText}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <p className="mt-1.5 truncate text-xs text-slate-300">
                        {m.altText}
                      </p>
                      <div className="mt-2">
                        <ConfirmDeleteButton
                          label="Remove"
                          disabled={isPending}
                          onConfirm={() =>
                            run(() => deleteProjectMediaAction(m.id, m.storagePath))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <form
                action={(fd) => run(() => uploadProjectMediaAction(fd))}
                className="mt-3 flex flex-wrap items-center gap-2"
              >
                <input type="hidden" name="projectId" value={proj.id} />
                <input
                  type="file"
                  name="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  required
                  className="text-xs text-slate-300 file:mr-2 file:rounded file:border file:border-white/15 file:bg-[#060611] file:px-2.5 file:py-1 file:font-mono file:text-xs file:text-cyan-300"
                />
                <input
                  name="altText"
                  placeholder="Alt text (required)"
                  required
                  className="rounded-lg border border-white/15 bg-[#060611] px-2.5 py-1.5 text-xs text-white"
                />
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    name="isCover"
                    className="h-3.5 w-3.5 accent-cyan-400"
                  />
                  <span>Cover</span>
                </label>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg border border-cyan-400/40 px-3 py-1.5 font-mono text-xs text-cyan-200"
                >
                  Upload Image
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
