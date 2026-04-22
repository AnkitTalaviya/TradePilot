import type { RealtimeStatus } from "@/app/store/use-app-store";
import { cn } from "@/lib/cn";

interface StatusPillProps {
  label: string;
  status?: RealtimeStatus | "warning";
}

const statusStyles: Record<NonNullable<StatusPillProps["status"]>, string> = {
  connected: "border-success/30 bg-success/10 text-success",
  ready: "border-info/30 bg-info/10 text-info",
  degraded: "border-warning/30 bg-warning/10 text-warning",
  offline: "border-danger/30 bg-danger/10 text-danger",
  warning: "border-warning/30 bg-warning/10 text-warning"
};

export function StatusPill({
  label,
  status = "ready"
}: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.18em]",
        statusStyles[status]
      )}
    >
      {label}
    </span>
  );
}
