import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type SurfaceProps = ComponentPropsWithoutRef<"div">;

export function Surface({ className, ...props }: SurfaceProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border/70 bg-surface/80 shadow-panel shadow-slate-950/50 backdrop-blur",
        className
      )}
      {...props}
    />
  );
}
