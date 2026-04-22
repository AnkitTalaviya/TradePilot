import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Surface } from "@/components/ui/surface";

interface SectionCardProps extends ComponentPropsWithoutRef<"section"> {
  title: string;
  description: string;
  headerSlot?: ReactNode;
}

export function SectionCard({
  title,
  description,
  headerSlot,
  children,
  ...props
}: SectionCardProps) {
  return (
    <section {...props}>
      <Surface className="p-5">
        <div className="mb-5 flex flex-col gap-3 border-b border-border/60 pb-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <h3 className="font-display text-xl font-semibold text-white">
              {title}
            </h3>
            <p className="max-w-2xl text-sm leading-6 text-slate-400">
              {description}
            </p>
          </div>
          {headerSlot}
        </div>
        {children}
      </Surface>
    </section>
  );
}
