"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

interface ConfirmDeleteButtonProps {
  label?: string;
  confirmLabel?: string;
  disabled?: boolean;
  onConfirm: () => Promise<void> | void;
}

export function ConfirmDeleteButton({
  label = "Delete",
  confirmLabel = "Confirm delete?",
  disabled = false,
  onConfirm,
}: ConfirmDeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 font-mono text-xs text-rose-200 transition-colors hover:border-rose-400 hover:bg-rose-500/20 disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        disabled={disabled}
        onClick={async () => {
          await onConfirm();
          setConfirming(false);
        }}
        className="inline-flex min-h-[36px] items-center rounded-lg bg-rose-500 px-3 py-1.5 font-mono text-xs font-semibold text-white hover:bg-rose-400 disabled:opacity-50"
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setConfirming(false)}
        className="inline-flex min-h-[36px] items-center rounded-lg border border-white/15 px-2.5 py-1.5 font-mono text-xs text-slate-300 hover:text-white"
      >
        Cancel
      </button>
    </div>
  );
}
