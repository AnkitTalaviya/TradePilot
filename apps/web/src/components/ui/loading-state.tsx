interface LoadingStateProps {
  label?: string;
}

export function LoadingState({
  label = "Loading live workspace data..."
}: LoadingStateProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-border/60 bg-background/35 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <div className="space-y-3">
        <div className="h-4 w-1/2 animate-pulse rounded-full bg-surfaceAlt/80" />
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-surfaceAlt/70" />
        <div className="h-4 w-5/6 animate-pulse rounded-full bg-surfaceAlt/60" />
      </div>
    </div>
  );
}
