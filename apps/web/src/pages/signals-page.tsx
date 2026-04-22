import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { RefreshButton } from "@/components/ui/refresh-button";
import { ScoreBar } from "@/components/ui/score-bar";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { useOpportunities } from "@/hooks/use-opportunities";

export function SignalsPage() {
  const opportunities = useOpportunities();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Opportunity Review"
        title="Signals"
        description="Ranked opportunities now arrive from the backend with breakdown scores, explanations, warning flags, and confidence. This page is built to keep signals explainable rather than merely attractive."
        actions={
          <RefreshButton
            onClick={() => void opportunities.refresh()}
            isRefreshing={opportunities.isRefreshing}
          />
        }
      />

      <SectionCard
        title="Ranked opportunities"
        description="Each card below exposes the factors behind the composite score, along with the reasons and warnings the desk should actually care about."
      >
        {opportunities.isLoading && !opportunities.data ? (
          <LoadingState label="Scoring the current scanner universe..." />
        ) : opportunities.error ? (
          <ErrorState
            message={opportunities.error}
            onRetry={() => void opportunities.refresh()}
          />
        ) : opportunities.data && opportunities.data.items.length ? (
          <div className="space-y-5">
            {opportunities.data.items.map((item) => (
              <article
                key={item.symbol}
                className="rounded-3xl border border-border/60 bg-background/45 p-5"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="info">#{item.rank}</Badge>
                      <h2 className="font-display text-2xl font-semibold text-white">
                        {item.symbol}
                      </h2>
                      <p className="text-sm text-slate-400">{item.name}</p>
                      <Badge tone="success">{item.setup_type}</Badge>
                    </div>
                    <p className="max-w-3xl text-sm leading-7 text-slate-300">
                      {item.explanation}
                    </p>
                    <div className="grid gap-4 md:grid-cols-[1.1fr,0.9fr]">
                      <div className="rounded-2xl border border-border/60 bg-surfaceAlt/40 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                          Key reasons
                        </p>
                        <div className="mt-3 space-y-2">
                          {item.key_reasons.map((reason) => (
                            <p
                              key={`${item.symbol}-${reason}`}
                              className="text-sm leading-6 text-slate-300"
                            >
                              {reason}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-border/60 bg-surfaceAlt/40 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                          Warnings
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {item.warning_flags.length ? (
                            item.warning_flags.map((flag) => (
                              <Badge key={`${item.symbol}-${flag}`} tone="warning">
                                {flag}
                              </Badge>
                            ))
                          ) : (
                            <Badge tone="success">No active warnings</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:w-[360px]">
                    <div className="rounded-2xl border border-border/60 bg-surfaceAlt/50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                        Composite score
                      </p>
                      <p className="mt-2 font-display text-3xl font-semibold text-white">
                        {item.score}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-surfaceAlt/50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                        Confidence
                      </p>
                      <p className="mt-2 font-display text-3xl font-semibold text-white">
                        {item.confidence}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                  <ScoreBar label="Momentum" value={item.momentum_score} tone="success" />
                  <ScoreBar label="Volume" value={item.volume_score} tone="info" />
                  <ScoreBar label="Sentiment" value={item.sentiment_score} tone="info" />
                  <ScoreBar
                    label="Sector strength"
                    value={item.sector_strength_score}
                    tone="success"
                  />
                  <ScoreBar label="Risk" value={item.risk_score} tone="danger" />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No signals available"
            description="Signals will appear here when the opportunity engine has ranked scanner output."
          />
        )}
      </SectionCard>
    </div>
  );
}
