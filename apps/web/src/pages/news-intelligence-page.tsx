import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { RefreshButton } from "@/components/ui/refresh-button";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { useNews } from "@/hooks/use-news";
import { formatTimestamp } from "@/lib/formatters";

export function NewsIntelligencePage() {
  const news = useNews();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Narratives"
        title="News Intelligence"
        description="Latest market and company headlines are now flowing through the API with source metadata, related symbols, sentiment, and catalyst tags. The UI is intentionally optimized for quick triage."
        actions={
          <RefreshButton onClick={() => void news.refresh()} isRefreshing={news.isRefreshing} />
        }
      />

      <SectionCard
        title="Latest headlines"
        description="Each item is already normalized enough to drive sentiment-aware ranking, symbol linking, and later review workflows."
        headerSlot={
          news.data ? <Badge tone="info">{news.data.items.length} items</Badge> : null
        }
      >
        {news.isLoading && !news.data ? (
          <LoadingState label="Loading the latest narrative flow..." />
        ) : news.error ? (
          <ErrorState message={news.error} onRetry={() => void news.refresh()} />
        ) : news.data && news.data.items.length ? (
          <div className="space-y-4">
            {news.data.items.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-border/60 bg-background/45 p-5"
              >
                <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-3">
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
                        {item.sentiment} {item.sentiment_score}
                      </Badge>
                      <Badge tone="neutral">{item.catalyst_type}</Badge>
                      <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                        {item.source} · {formatTimestamp(item.published_at)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white">
                        {item.headline}
                      </h3>
                      <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-300">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 xl:max-w-sm xl:justify-end">
                    {item.related_symbols.map((symbol) => (
                      <Badge key={`${item.id}-${symbol}`} tone="info">
                        {symbol}
                      </Badge>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No news items available"
            description="When the feed is populated, headlines will appear here with sentiment and catalyst context."
          />
        )}
      </SectionCard>
    </div>
  );
}
