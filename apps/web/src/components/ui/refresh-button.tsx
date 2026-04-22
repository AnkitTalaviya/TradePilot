import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/cn";

interface RefreshButtonProps {
  onClick: () => void;
  isRefreshing?: boolean;
}

export function RefreshButton({
  onClick,
  isRefreshing = false
}: RefreshButtonProps) {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 rounded-2xl border border-border/70 bg-background/50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:border-accent/40 hover:text-white"
      onClick={onClick}
    >
      <RefreshCw
        className={cn("h-4 w-4", isRefreshing ? "animate-spin text-accent" : "text-slate-400")}
      />
      Refresh
    </button>
  );
}
