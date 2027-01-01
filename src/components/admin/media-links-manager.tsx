"use client";

import { useState, useTransition } from "react";
import {
  activateResumeAction,
  deleteCollectionRecordAction,
  deleteResumeAction,
  togglePublishFlagAction,
  uploadResumeAction,
  upsertSocialLinkAction,
  type ActionResult,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { StatusBanner } from "@/components/admin/status-banner";
import type { SocialLink } from "@/lib/schemas/portfolio";
import type { AdminResumeFile } from "@/lib/services/admin-service";

interface MediaLinksManagerProps {
  resumes: AdminResumeFile[];
  socialLinks: Array<SocialLink & { id: string }>;
}

export function MediaLinksManager({ resumes, socialLinks }: MediaLinksManagerProps) {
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

      {/* Résumé Upload & List */}
      <section className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6">
        <h2 className="font-display text-lg font-semibold text-white">
          Résumé Management (PDF)
        </h2>

        <form
          action={(fd) => run(() => uploadResumeAction(fd))}
          className="flex flex-wrap items-center gap-3"
        >
          <input
            type="file"
            name="file"
            accept="application/pdf"
            required
            className="text-xs text-slate-300 file:mr-3 file:rounded-lg file:border file:border-white/15 file:bg-[#060611] file:px-3 file:py-2 file:font-mono file:text-xs file:text-cyan-300"
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611]"
          >
            Upload &amp; Set Active
          </button>
        </form>

        {resumes.length === 0 ? (
          <p className="text-sm text-slate-400">
            No résumé uploaded yet. Upload a PDF to enable the public Download Résumé
            button.
          </p>
        ) : (
          <div className="space-y-2 pt-2">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#060611] px-4 py-3"
              >
                <div>
                  <a
                    href={resume.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-cyan-300 hover:underline"
                  >
                    {resume.fileName}
                  </a>
                  <p className="font-mono text-[11px] text-slate-400">
                    {(resume.fileSize / 1024).toFixed(1)} KB ·{" "}
                    {resume.isActive ? "Active on site" : "Inactive"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!resume.isActive ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => run(() => activateResumeAction(resume.id))}
                      className="rounded-lg border border-cyan-400/40 px-3 py-1 font-mono text-xs text-cyan-200"
                    >
                      Set Active
                    </button>
                  ) : null}
                  <ConfirmDeleteButton
                    disabled={isPending}
                    onConfirm={() =>
                      run(() => deleteResumeAction(resume.id, resume.storagePath))
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Social Links */}
      <section className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6">
        <h2 className="font-display text-lg font-semibold text-white">Social Links</h2>

        <form
          action={(fd) => run(() => upsertSocialLinkAction(fd))}
          className="grid gap-3 border-b border-white/10 pb-5 sm:grid-cols-4"
        >
          <input
            name="platform"
            placeholder="Platform (e.g. GitHub)"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="label"
            placeholder="Label"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input
            name="slug"
            placeholder="slug"
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 font-mono text-sm text-white"
          />
          <input
            name="url"
            type="url"
            placeholder="https://..."
            required
            className="rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
          <input type="hidden" name="displayOrder" value={socialLinks.length + 1} />
          <input type="hidden" name="isPublished" value="on" />
          <div className="sm:col-span-4">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611]"
            >
              Add Social Link
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {socialLinks.map((link) => (
            <div
              key={link.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#060611] px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-white">{link.label}</p>
                <p className="font-mono text-xs text-slate-400">{link.url}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(() =>
                      togglePublishFlagAction("social_links", link.id, !link.isPublished),
                    )
                  }
                  className="rounded-lg border border-white/15 px-3 py-1 font-mono text-xs text-slate-200"
                >
                  {link.isPublished ? "Hide" : "Show"}
                </button>
                <ConfirmDeleteButton
                  disabled={isPending}
                  onConfirm={() =>
                    run(() => deleteCollectionRecordAction("social_links", link.id))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
