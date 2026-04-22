import { Activity, Globe2, Newspaper, ShieldAlert, TrendingUp } from "lucide-react";
import type { MarketMover } from "@/api/market";
import type { OpportunityItem } from "@/api/opportunities";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { StatCard } from "@/components/cards/stat-card";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FeedbackNotice } from "@/components/ui/feedback-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { OpportunityActionButtons } from "@/components/ui/opportunity-action-buttons";
import { RefreshButton } from "@/components/ui/refresh-button";
import { useMarketMovers } from "@/hooks/use-market-movers";
import { useMarketOverview } from "@/hooks/use-market-overview";
import { useNews } from "@/hooks/use-news";
import { useOpportunities } from "@/hooks/use-opportunities";
import { useOpportunityActions } from "@/hooks/use-opportunity-actions";
import {
  formatCompactNumber,
  formatCurrency,
  formatRelativeVolume,
  formatSignedPercent,
  formatTimestamp
} from "@/lib/formatters";

function getRiskRegimeTone(regime: string): BadgeTone {
  if (regime === "risk-on") {
    return "success";
  }

  if (regime === "risk-off") {
    return "danger";
  }

  return "warning";
}

function renderMoverList(title: string, items: MarketMover[], tone: BadgeTone) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-lg font-semibold text-white">{title}</h4>
        <Badge tone={tone}>{items.length} names</Badge>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={`${title}-${item.symbol}`}
            className="rounded-2xl border border-border/60 bg-background/45 p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-white">{item.symbol}</p>
                <p className="mt-1 text-sm text-slate-400">{item.name}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-white">{formatCurrency(item.price)}</p>
                <p
                  className={`mt-1 text-sm ${
                    item.change_percent >= 0 ? "text-success" : "text-danger"
                  }`}
                >
                  {formatSignedPercent(item.change_percent)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs uppercase tracking-[0.18em] text-slate-500">
              <span>RVOL {formatRelativeVolume(item.relative_volume)}</span>
              <span>Vol {formatCompactNumber(item.volume)}</span>
              <span>{item.sector}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function renderOpportunityList(
  items: OpportunityItem[],
  onSave: (symbol: string) => void,
  onDismiss: (symbol: string) => void,
  onAddToWatchlist: (symbol: string) => void
) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div
          key={item.symbol}
          className="rounded-2xl border border-border/60 bg-background/45 p-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="info">#{item.rank}</Badge>
                <p className="font-display text-lg font-semibold text-white">
                  {item.symbol}
                </p>
                <p className="text-sm text-slate-400">{item.name}</p>
              </div>
              <p className="text-sm leading-6 text-slate-300">{item.explanation}</p>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-semibold text-white">
                {item.score}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Score
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="success">{item.setup_type}</Badge>
            <Badge tone="info">Sentiment {item.sentiment_score}</Badge>
            {item.warning_flags.slice(0, 2).map((flag) => (
              <Badge key={flag} tone="warning">
                {flag}
              </Badge>
            ))}
          </div>
          <div className="mt-4">
            <OpportunityActionButtons
              compact
              onSave={() => onSave(item.symbol)}
              onDismiss={() => onDismiss(item.symbol)}
              onAddToWatchlist={() => onAddToWatchlist(item.symbol)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const overview = useMarketOverview();
  const movers = useMarketMovers();
  const opportunities = useOpportunities();
  const news = useNews();
  const opportunityActions = useOpportunityActions();

  const refreshAll = async () => {
    await Promise.all([
      overview.refresh(),
      movers.refresh(),
      opportunities.refresh(),
      news.refresh()
    ]);
  };

  const isRefreshing =
    overview.isRefreshing ||
    movers.isRefreshing ||
    opportunities.isRefreshing ||
    news.isRefreshing;

  const marketTimestamp =
    overview.data?.timestamp ??
    movers.data?.timestamp ??
    opportunities.data?.timestamp ??
    news.data?.timestamp;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Market Command"
        title="Market overview and ranked research flow"
        description="This MVP slice now flows directly into persistence: opportunities can be saved, dismissed, or routed into the default watchlist without leaving the main market view."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {marketTimestamp ? (
              <Badge tone="neutral">Updated {formatTimestamp(marketTimestamp)}</Badge>
            ) : null}
            <RefreshButton onClick={() => void refreshAll()} isRefreshing={isRefreshing} />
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

      {overview.isLoading && !overview.data ? (
        <LoadingState label="Loading market overview and desk posture..." />
      ) : overview.error ? (
        <ErrorState message={overview.error} onRetry={() => void overview.refresh()} />
      ) : overview.data ? (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Object.entries(overview.data.indices).map(([symbol, snapshot]) => (
              <StatCard
                key={symbol}
                label={symbol}
                value={formatCurrency(snapshot.price)}
                helper={`${formatSignedPercent(snapshot.change_percent)} on the session`}
                indicator={
                  <TrendingUp
                    className={`h-8 w-8 ${
                      snapshot.change_percent >= 0 ? "text-success" : "text-danger"
                    }`}
                  />
                }
              />
            ))}
          </section>

          <section className="rounded-3xl border border-border/70 bg-surface/80 p-5 shadow-panel shadow-slate-950/50">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">{overview.data.market_status}</Badge>
                  <Badge tone={getRiskRegimeTone(overview.data.risk_regime)}>
                    {overview.data.risk_regime}
                  </Badge>
                  <Badge tone="success">{overview.data.top_sector_today}</Badge>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    Desk posture remains {overview.data.risk_regime}.
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                    Breadth favors advancers by{" "}
                    {overview.data.breadth.advancers - overview.data.breadth.decliners}{" "}
                    names while {overview.data.volatility_proxy.symbol} sits at{" "}
                    {overview.data.volatility_proxy.value.toFixed(1)}, signaling a
                    constructive but still selective tape.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/60 bg-background/45 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Breadth
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">
                    {overview.data.breadth.advancers}/{overview.data.breadth.decliners}
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/45 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Volatility
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">
                    {overview.data.volatility_proxy.value.toFixed(1)}
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/45 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Sector Lead
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">
                    {overview.data.top_sector_today}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.05fr,0.95fr]">
        <SectionCard
          title="Top opportunities"
          description="The highest-ranked research candidates can now be promoted into saved or watchlist state directly from the dashboard."
          headerSlot={<Badge tone="info">Ranking engine</Badge>}
        >
          {opportunities.isLoading && !opportunities.data ? (
            <LoadingState label="Calculating ranked opportunities..." />
          ) : opportunities.error ? (
            <ErrorState
              message={opportunities.error}
              onRetry={() => void opportunities.refresh()}
            />
          ) : opportunities.data && opportunities.data.items.length ? (
            renderOpportunityList(
              opportunities.data.items.slice(0, 4),
              (symbol) => void opportunityActions.saveOpportunityAction(symbol),
              (symbol) => void opportunityActions.dismissOpportunityAction(symbol),
              (symbol) => void opportunityActions.addToDefaultWatchlist(symbol)
            )
          ) : (
            <EmptyState
              title="No opportunities available"
              description="Scanner candidates will appear here once the ranking engine has data to score."
            />
          )}
        </SectionCard>

        <SectionCard
          title="Latest news feed"
          description="Recent headlines provide the narrative context feeding sentiment and opportunity confidence."
          headerSlot={<Badge tone="info">News intelligence</Badge>}
        >
          {news.isLoading && !news.data ? (
            <LoadingState label="Loading market and company headlines..." />
          ) : news.error ? (
            <ErrorState message={news.error} onRetry={() => void news.refresh()} />
          ) : news.data && news.data.items.length ? (
            <div className="space-y-3">
              {news.data.items.slice(0, 4).map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border/60 bg-background/45 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        item.sentiment === "bullish"
                          ? "success"
                          : item.sentiment === "bearish"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {item.sentiment}
                    </Badge>
                    <Badge tone="neutral">{item.catalyst_type}</Badge>
                    <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                      {item.source} | {formatTimestamp(item.published_at)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-white">
                    {item.headline}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{item.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.related_symbols.map((symbol) => (
                      <Badge key={`${item.id}-${symbol}`} tone="info">
                        {symbol}
                      </Badge>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No headlines available"
              description="The latest market and company news will render here when available."
            />
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Top movers snapshot"
        description="A quick read on leadership, weakness, and liquidity concentration across the tape."
        headerSlot={<Badge tone="info">Live movers</Badge>}
      >
        {movers.isLoading && !movers.data ? (
          <LoadingState label="Loading mover baskets..." />
        ) : movers.error ? (
          <ErrorState message={movers.error} onRetry={() => void movers.refresh()} />
        ) : movers.data ? (
          <div className="grid gap-5 xl:grid-cols-3">
            {renderMoverList("Top Gainers", movers.data.top_gainers.slice(0, 3), "success")}
            {renderMoverList("Top Losers", movers.data.top_losers.slice(0, 3), "danger")}
            {renderMoverList("Most Active", movers.data.most_active.slice(0, 3), "info")}
          </div>
        ) : null}
      </SectionCard>

      <SectionCard
        title="Why this slice matters"
        description="The platform now behaves more like a working research terminal than a read-only demo."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-border/60 bg-background/45 p-4">
            <Globe2 className="h-5 w-5 text-info" />
            <p className="mt-3 font-medium text-white">Market overview</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Index posture, breadth, volatility, and risk regime are served through the API.
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background/45 p-4">
            <Activity className="h-5 w-5 text-success" />
            <p className="mt-3 font-medium text-white">Scanner candidates</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Ranked names can now be pushed into saved or watchlist state from the same surface.
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background/45 p-4">
            <Newspaper className="h-5 w-5 text-warning" />
            <p className="mt-3 font-medium text-white">Narrative context</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              News stays linked to symbols and continues feeding usable sentiment inputs.
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background/45 p-4">
            <ShieldAlert className="h-5 w-5 text-danger" />
            <p className="mt-3 font-medium text-white">Research memory</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Opportunity state and paper trading now persist, so the app can support an actual workflow.
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
