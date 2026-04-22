import type { ReactNode } from "react";
import { Surface } from "@/components/ui/surface";

interface StatCardProps {
  label: string;
  value: string;
  helper: string;
  indicator?: ReactNode;
}

export function StatCard({
  label,
  value,
  helper,
  indicator
}: StatCardProps) {
  return (
    <Surface className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            {label}
          </p>
          <p className="font-display text-3xl font-semibold text-white">
            {value}
          </p>
          <p className="text-sm leading-6 text-slate-400">{helper}</p>
        </div>
        {indicator}
      </div>
    </Surface>
  );
}
