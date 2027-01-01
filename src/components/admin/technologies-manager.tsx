"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  deleteCollectionRecordAction,
  reorderRecordAction,
  togglePublishFlagAction,
  upsertCategoryAction,
  upsertTechnologyAction,
  type ActionResult,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { StatusBanner } from "@/components/admin/status-banner";
import type { Technology, TechnologyCategory } from "@/lib/schemas/portfolio";

interface TechnologiesManagerProps {
  categories: Array<TechnologyCategory & { id: string }>;
  technologies: Array<Technology & { id: string; categoryId: string }>;
}

export function TechnologiesManager({
  categories,
  technologies,
}: TechnologiesManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const run = (fn: () => Promise<ActionResult>) => {
    startTransition(async () => {
      setResult(await fn());
    });
  };

  return (
    <div className="space-y-10">
      <StatusBanner result={result} />

      {/* Add Category */}
      <form
        action={(fd) => run(() => upsertCategoryAction(fd))}
        className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <h2 className="font-display text-lg font-semibold text-white">
          Add Technology Category
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            name="name"
            placeholder="Category name (e.g. Cloud)"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="slug"
            placeholder="slug-name"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 font-mono text-sm text-white"
          />
          <input
            name="displayOrder"
            type="number"
            defaultValue={categories.length + 1}
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>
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
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300"
          >
            Add Category
          </button>
        </div>
      </form>

      {/* Categories List */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-white">
          Categories ({categories.length})
        </h2>
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b0d1e]/80 px-4 py-3"
          >
            <div>
              <p className="font-medium text-white">{cat.name}</p>
              <p className="font-mono text-xs text-slate-400">{cat.slug}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  run(() => reorderRecordAction("technology_categories", cat.id, "up"))
                }
                aria-label={`Move ${cat.name} up`}
                className="rounded border border-white/15 p-1.5 text-slate-300 hover:text-cyan-300"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  run(() => reorderRecordAction("technology_categories", cat.id, "down"))
                }
                aria-label={`Move ${cat.name} down`}
                className="rounded border border-white/15 p-1.5 text-slate-300 hover:text-cyan-300"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  run(() =>
                    togglePublishFlagAction(
                      "technology_categories",
                      cat.id,
                      !cat.isPublished,
                    ),
                  )
                }
                className="rounded-lg border border-white/15 px-3 py-1 font-mono text-xs text-slate-200 hover:border-cyan-400/50"
              >
                {cat.isPublished ? "Unpublish" : "Publish"}
              </button>
              <ConfirmDeleteButton
                disabled={isPending}
                onConfirm={() =>
                  run(() => deleteCollectionRecordAction("technology_categories", cat.id))
                }
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add Technology */}
      <form
        action={(fd) => {
          const catId = String(fd.get("categoryId") ?? "");
          const cat = categories.find((c) => c.id === catId);
          if (cat) fd.set("categorySlug", cat.slug);
          run(() => upsertTechnologyAction(fd));
        }}
        className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <h2 className="font-display text-lg font-semibold text-white">Add Technology</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <select
            name="categoryId"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <input
            name="name"
            placeholder="Name (e.g. Kubernetes)"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="slug"
            placeholder="slug-name"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 font-mono text-sm text-white"
          />
          <input
            name="iconKey"
            defaultValue="code"
            placeholder="Lucide icon key"
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 font-mono text-sm text-white"
          />
        </div>
        <input type="hidden" name="displayOrder" value={technologies.length + 1} />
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
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300"
          >
            Add Technology
          </button>
        </div>
      </form>

      {/* Technologies List */}
      <div className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-white">
          Technologies ({technologies.length})
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {technologies.map((tech) => (
            <div
              key={tech.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0b0d1e]/75 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">{tech.name}</p>
                <p className="truncate font-mono text-[11px] text-slate-400">
                  {tech.categorySlug}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() =>
                      togglePublishFlagAction("technologies", tech.id, !tech.isPublished),
                    )
                  }
                  className="rounded border border-white/15 px-2 py-1 font-mono text-[11px] text-slate-200"
                >
                  {tech.isPublished ? "Hide" : "Show"}
                </button>
                <ConfirmDeleteButton
                  label="Del"
                  disabled={isPending}
                  onConfirm={() =>
                    run(() => deleteCollectionRecordAction("technologies", tech.id))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
