import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ActionResult } from "@/app/admin/actions";

export function StatusBanner({ result }: { result: ActionResult | null }) {
  if (!result) return null;

  return (
    <div
      role="status"
      className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
        result.ok
          ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-200"
          : "border-rose-400/40 bg-rose-400/10 text-rose-200"
      }`}
    >
      {result.ok ? (
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{result.message}</span>
    </div>
  );
}
