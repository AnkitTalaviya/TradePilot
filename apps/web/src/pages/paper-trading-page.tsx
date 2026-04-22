import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { DataTable } from "@/components/tables/data-table";
import { StatusPill } from "@/components/ui/status-pill";

const paperTradingRows = [
  {
    capability: "Portfolio ledger",
    detail: "Cash, positions, realized and unrealized P&L, and exposure snapshots.",
    status: <StatusPill label="Next Step" status="warning" />
  },
  {
    capability: "Execution simulator",
    detail: "Market and limit order flows with slippage, fees, and session rules.",
    status: <StatusPill label="Planned" status="warning" />
  },
  {
    capability: "Audit trail",
    detail: "Signal provenance, user intent, and replayable order decisions.",
    status: <StatusPill label="Architected" status="ready" />
  }
];

export function PaperTradingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Simulation"
        title="Paper Trading"
        description="Paper-trading belongs here as a controlled research workflow, not as a hidden auto-execution layer. The foundation is structured to keep simulation logic inspectable and testable."
      />

      <SectionCard
        title="Simulation roadmap"
        description="This page should evolve into the operational bridge between signals and disciplined practice."
      >
        <DataTable
          columns={[
            { key: "capability", header: "Capability" },
            { key: "detail", header: "Implementation Direction" },
            { key: "status", header: "Status", className: "whitespace-nowrap" }
          ]}
          rows={paperTradingRows}
        />
      </SectionCard>
    </div>
  );
}
