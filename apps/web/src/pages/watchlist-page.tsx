import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { DataTable } from "@/components/tables/data-table";
import { StatusPill } from "@/components/ui/status-pill";

const watchlistRows = [
  {
    focus: "Saved symbols",
    detail: "User-managed tickers with notes, conviction state, and catalyst tags.",
    status: <StatusPill label="Planned" status="warning" />
  },
  {
    focus: "Alert posture",
    detail: "Thresholds for technical, sentiment, and event-driven changes.",
    status: <StatusPill label="Scaffolded" status="ready" />
  },
  {
    focus: "Cross-module linking",
    detail: "Shared symbol references between scanner, signals, and paper-trading.",
    status: <StatusPill label="Ready" status="connected" />
  }
];

export function WatchlistPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curated Lists"
        title="Watchlist"
        description="Watchlists should become the connective tissue between discovery, thesis management, and simulation. The current layout keeps room for notes, alerts, and symbol-level context."
      />

      <SectionCard
        title="Watchlist operating model"
        description="The foundation is prepared for analyst-owned lists instead of generic favorites, which keeps the product aligned with research discipline."
      >
        <DataTable
          columns={[
            { key: "focus", header: "Capability" },
            { key: "detail", header: "Design Detail" },
            { key: "status", header: "Status", className: "whitespace-nowrap" }
          ]}
          rows={watchlistRows}
        />
      </SectionCard>
    </div>
  );
}
