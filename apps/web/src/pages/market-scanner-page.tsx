import { useState } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FeedbackNotice } from "@/components/ui/feedback-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { OpportunityActionButtons } from "@/components/ui/opportunity-action-buttons";
import { RefreshButton } from "@/components/ui/refresh-button";
import { useOpportunityActions } from "@/hooks/use-opportunity-actions";
import { useScanner } from "@/hooks/use-scanner";
import {
  formatCurrency,
  formatRelativeVolume,
  formatSignedPercent
} from "@/lib/formatters";

export function MarketScannerPage() {
  const scanner = useScanner();
  const opportunityActions = useOpportunityActions();
  const [searchTerm, setSearchTerm] = useState("");
  const [sectorFilter, setSectorFilter] = useState("All sectors");

  const sectors = [
    "All sectors",
    ...new Set((scanner.data?.items ?? []).map((item) => item.sector))
  ];

  const filteredItems = (scanner.data?.items ?? []).filter((item) => {
    const matchesSearch =
      !searchTerm ||
      item.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSector = sectorFilter === "All sectors" || item.sector === sectorFilter;

    return matchesSearch && matchesSector;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Scanner"
        title="Market Scanner"
        description="The scanner now doubles as an action surface: high-scoring candidates can be saved, dismissed, or routed into the default watchlist directly from the ranked table."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="info">{filteredItems.length} matches</Badge>
            <RefreshButton
              onClick={() => void scanner.refresh()}
              isRefreshing={scanner.isRefreshing}
            />
          </div>
        }
      />

      {opportunityActions.feedback ? (
        <FeedbackNotice
          tone={opportunityActions.feedback.tone}
          message={opportunityActions.feedback.message}
          onDismiss={opportunityActions.clearFeedback}
        />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
        <SectionCard
          title="Search and filters"
          description="This MVP keeps filtering client-side, but the UI is shaped to map cleanly to future query parameters and saved scanner presets."
        >
          <div className="grid gap-4 md:grid-cols-[1.25fr,0.75fr]">
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Symbol or company
              </span>
              <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/45 px-4 py-3">
                <Search className="h-4 w-4 text-slate-500" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search NVDA, AMD, Palantir..."
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Sector
              </span>
              <select
                value={sectorFilter}
                onChange={(event) => setSectorFilter(event.target.value)}
                className="w-full rounded-2xl border border-border/70 bg-background/45 px-4 py-3 text-sm text-white outline-none"
              >
                {sectors.map((sector) => (
                  <option key={sector} value={sector}>
                    {sector}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </SectionCard>

        <SectionCard
          title="Scanner posture"
          description="A ranked scanner only earns trust when it stays transparent about how names are filtered and why they score well."
        >
          <div className="space-y-3 text-sm leading-6 text-slate-300">
            <div className="rounded-2xl border border-accent/20 bg-accent/10 p-4">
              Ranking combines price momentum, relative volume, symbol-linked news sentiment, sector strength, and risk penalties.
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
              Results auto-refresh on a short interval so the page already behaves like a live workspace.
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
              Save, dismiss, and watchlist actions now create persistent state without leaving the scanner.
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Live scanner candidates"
        description="Candidates below already reflect the initial scoring engine, news-aware ranking logic, and persistent opportunity actions."
      >
        {scanner.isLoading && !scanner.data ? (
          <LoadingState label="Running scanner candidates..." />
        ) : scanner.error ? (
          <ErrorState message={scanner.error} onRetry={() => void scanner.refresh()} />
        ) : filteredItems.length ? (
          <DataTable
            columns={[
              { key: "symbol", header: "Symbol" },
              { key: "price", header: "Price" },
              { key: "change", header: "Change" },
              { key: "score", header: "Score" },
              { key: "sentiment", header: "Sentiment" },
              { key: "setup", header: "Setup" },
              { key: "rvol", header: "RVOL" },
              { key: "sector", header: "Sector" },
              { key: "news", header: "News", className: "whitespace-nowrap" },
              { key: "actions", header: "Actions", className: "whitespace-nowrap" }
            ]}
            rows={filteredItems.map((item) => ({
              symbol: (
                <div className="space-y-1">
                  <p className="font-semibold text-white">{item.symbol}</p>
                  <p className="text-xs text-slate-500">{item.name}</p>
                </div>
              ),
              price: formatCurrency(item.price),
              change: (
                <span className={item.change_percent >= 0 ? "text-success" : "text-danger"}>
                  {formatSignedPercent(item.change_percent)}
                </span>
              ),
              score: <span className="font-semibold text-white">{item.score}</span>,
              sentiment: (
                <Badge
                  tone={
                    item.sentiment_score >= 65
                      ? "success"
                      : item.sentiment_score <= 40
                        ? "danger"
                        : "warning"
                  }
                >
                  {item.sentiment_score}
                </Badge>
              ),
              setup: <Badge tone="info">{item.setup_type}</Badge>,
              rvol: formatRelativeVolume(item.relative_volume),
              sector: item.sector,
              news: item.has_news ? (
                <Badge tone="success">Linked</Badge>
              ) : (
                <Badge tone="warning">Sparse</Badge>
              ),
              actions: (
                <OpportunityActionButtons
                  compact
                  onSave={() => void opportunityActions.saveOpportunityAction(item.symbol)}
                  onDismiss={() =>
                    void opportunityActions.dismissOpportunityAction(item.symbol)
                  }
                  onAddToWatchlist={() =>
                    void opportunityActions.addToDefaultWatchlist(item.symbol)
                  }
                />
              )
            }))}
          />
        ) : (
          <EmptyState
            title="No candidates match the current filters"
            description="Adjust the search term or sector filter to expand the live scanner results."
          />
        )}
        {scanner.data ? (
          <p className="mt-4 text-xs uppercase tracking-[0.18em] text-slate-500">
            {scanner.data.items.length} candidates loaded from the active provider
          </p>
        ) : null}
      </SectionCard>
    </div>
  );
}
