import { cn } from "@/lib/cn";

interface ScoreBarProps {
  label: string;
  value: number;
  tone?: "info" | "success" | "warning" | "danger";
}

const toneStyles: Record<NonNullable<ScoreBarProps["tone"]>, string> = {
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger"
};

export function ScoreBar({
  label,
  value,
  tone = "info"
}: ScoreBarProps) {
  const boundedValue = Math.max(0, Math.min(100, value));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.18em] text-slate-400">
        <span>{label}</span>
        <span className="font-semibold text-white">{boundedValue}</span>
      </div>
      <div className="h-2 rounded-full bg-background/80">
        <div
          className={cn("h-full rounded-full transition-all", toneStyles[tone])}
          style={{ width: `${boundedValue}%` }}
        />
      </div>
    </div>
  );
}
