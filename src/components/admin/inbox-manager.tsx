"use client";

import { useState, useTransition } from "react";
import { Archive, Check, Mail } from "lucide-react";
import {
  deleteCollectionRecordAction,
  updateContactMessageStatusAction,
  type ActionResult,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { StatusBanner } from "@/components/admin/status-banner";
import type { AdminContactMessage } from "@/lib/services/admin-service";

export function InboxManager({ messages }: { messages: AdminContactMessage[] }) {
  const [filter, setFilter] = useState<"all" | "unread" | "read" | "archived">("all");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const visible =
    filter === "all" ? messages : messages.filter((m) => m.status === filter);

  const handleStatus = (id: string, status: "unread" | "read" | "archived") => {
    startTransition(async () => {
      setResult(await updateContactMessageStatusAction(id, status));
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      setResult(await deleteCollectionRecordAction("contact_messages", id));
    });
  };

  return (
    <div className="space-y-6">
      <StatusBanner result={result} />

      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "read", "archived"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-lg border px-3.5 py-1.5 font-mono text-xs uppercase ${
              filter === tab
                ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                : "border-white/10 bg-[#0b0d1e] text-slate-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-8 text-center text-sm text-slate-400">
          No messages in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((msg) => (
            <article
              key={msg.id}
              className="rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {msg.name}
                  </h3>
                  <a
                    href={`mailto:${msg.email}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{msg.email}</span>
                  </a>
                </div>
                <span className="rounded-full border border-white/10 bg-[#060611] px-2.5 py-0.5 font-mono text-[11px] text-slate-300 uppercase">
                  {msg.status}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                {msg.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <span className="font-mono text-[11px] text-slate-500">
                  {new Date(msg.createdAt).toLocaleString()}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {msg.status !== "read" ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleStatus(msg.id, "read")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/15 px-3 py-1 font-mono text-xs text-slate-200 hover:border-cyan-400/50"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark read</span>
                    </button>
                  ) : null}
                  {msg.status !== "archived" ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleStatus(msg.id, "archived")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/15 px-3 py-1 font-mono text-xs text-slate-200 hover:border-violet-400/50"
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Archive</span>
                    </button>
                  ) : null}
                  <ConfirmDeleteButton
                    disabled={isPending}
                    onConfirm={() => handleDelete(msg.id)}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
