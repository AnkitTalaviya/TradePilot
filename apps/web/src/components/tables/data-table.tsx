import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface DataTableColumn<Row> {
  key: keyof Row;
  header: string;
  className?: string;
}

interface DataTableProps<Row extends Record<string, ReactNode>> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  emptyMessage?: string;
}

export function DataTable<Row extends Record<string, ReactNode>>({
  columns,
  rows,
  emptyMessage = "No data available yet."
}: DataTableProps<Row>) {
  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 px-4 py-8 text-center text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border/60">
          <thead className="bg-background/60">
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={cn(
                    "px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.22em] text-slate-500",
                    column.className
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 bg-surfaceAlt/35">
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="transition hover:bg-white/[0.02]">
                {columns.map((column) => (
                  <td
                    key={String(column.key)}
                    className={cn("px-4 py-4 align-top text-sm text-slate-300", column.className)}
                  >
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
