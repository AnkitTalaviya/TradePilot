import { BookmarkPlus, EyeOff, ListPlus } from "lucide-react";
import { cn } from "@/lib/cn";

interface OpportunityActionButtonsProps {
  onSave: () => void;
  onDismiss: () => void;
  onAddToWatchlist: () => void;
  compact?: boolean;
}

export function OpportunityActionButtons({
  onSave,
  onDismiss,
  onAddToWatchlist,
  compact = false
}: OpportunityActionButtonsProps) {
  const baseClassName = cn(
    "inline-flex items-center gap-2 rounded-xl border border-border/70 bg-background/50 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-slate-200 transition hover:border-accent/40 hover:text-white",
    compact ? "px-2.5 py-2 text-[11px]" : ""
  );

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={baseClassName} onClick={onSave}>
        <BookmarkPlus className="h-3.5 w-3.5 text-success" />
        Save
      </button>
      <button type="button" className={baseClassName} onClick={onAddToWatchlist}>
        <ListPlus className="h-3.5 w-3.5 text-info" />
        Watchlist
      </button>
      <button type="button" className={baseClassName} onClick={onDismiss}>
        <EyeOff className="h-3.5 w-3.5 text-warning" />
        Dismiss
      </button>
    </div>
  );
}
