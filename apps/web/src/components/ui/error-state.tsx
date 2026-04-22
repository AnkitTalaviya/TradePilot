import { AlertTriangle } from "lucide-react";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="rounded-2xl border border-danger/25 bg-danger/10 p-5 text-sm text-slate-200">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-danger" />
        <div className="space-y-3">
          <p className="leading-6">{message}</p>
          {onRetry ? (
            <button
              type="button"
              className="rounded-xl border border-danger/30 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-white transition hover:bg-danger/10"
              onClick={onRetry}
            >
              Retry
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
