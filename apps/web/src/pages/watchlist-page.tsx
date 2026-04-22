import { useEffect, useMemo, useState } from "react";
import { PencilLine, Plus, Trash2 } from "lucide-react";
import {
  addWatchlistItem,
  createWatchlist,
  deleteWatchlist,
  deleteWatchlistItem,
  updateWatchlist,
  updateWatchlistItem
} from "@/api/watchlists";
import {
  updateDismissedOpportunity,
  updateSavedOpportunity
} from "@/api/opportunity-actions";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { DataTable } from "@/components/tables/data-table";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FeedbackNotice } from "@/components/ui/feedback-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { RefreshButton } from "@/components/ui/refresh-button";
import { useDismissedOpportunities } from "@/hooks/use-dismissed-opportunities";
import { useSavedOpportunities } from "@/hooks/use-saved-opportunities";
import { useWatchlistDetail } from "@/hooks/use-watchlist-detail";
import { useWatchlists } from "@/hooks/use-watchlists";
import {
  formatCurrency,
  formatSignedPercent,
  formatTimestamp
} from "@/lib/formatters";

type FeedbackState = {
  tone: "success" | "error" | "info";
  message: string;
};

const inputClassName =
  "w-full rounded-xl border border-border/70 bg-background/50 px-3 py-2 text-sm text-white outline-none transition focus:border-accent/40";

const actionButtonClassName =
  "inline-flex items-center justify-center rounded-xl border border-border/70 bg-background/50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 transition hover:border-accent/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected request error.";
}

function getSentimentTone(score: number | null): BadgeTone {
  if (score === null) {
    return "neutral";
  }

  if (score >= 65) {
    return "success";
  }

  if (score <= 40) {
    return "danger";
  }

  return "warning";
}

export function WatchlistPage() {
  const watchlists = useWatchlists();
  const savedOpportunities = useSavedOpportunities();
  const dismissedOpportunities = useDismissedOpportunities();

  const [selectedWatchlistId, setSelectedWatchlistId] = useState<string | null>(null);
  const [newWatchlistName, setNewWatchlistName] = useState("");
  const [renameWatchlistName, setRenameWatchlistName] = useState("");
  const [symbolInput, setSymbolInput] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});
  const [dismissedNotes, setDismissedNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const items = watchlists.data?.watchlists ?? [];
    if (!items.length) {
      setSelectedWatchlistId(null);
      return;
    }

    const stillSelected = items.some((item) => item.id === selectedWatchlistId);
    if (!stillSelected) {
      setSelectedWatchlistId((items.find((item) => item.is_default) ?? items[0]).id);
    }
  }, [selectedWatchlistId, watchlists.data]);

  const selectedWatchlist = useWatchlistDetail(selectedWatchlistId);

  useEffect(() => {
    if (!selectedWatchlist.data) {
      return;
    }

    setRenameWatchlistName(selectedWatchlist.data.name);
    setItemNotes(
      Object.fromEntries(
        selectedWatchlist.data.items.map((item) => [item.id, item.note ?? ""])
      )
    );
  }, [selectedWatchlist.data]);

  useEffect(() => {
    if (!savedOpportunities.data) {
      return;
    }

    setSavedNotes(
      Object.fromEntries(savedOpportunities.data.items.map((item) => [item.id, item.note ?? ""]))
    );
  }, [savedOpportunities.data]);

  useEffect(() => {
    if (!dismissedOpportunities.data) {
      return;
    }

    setDismissedNotes(
      Object.fromEntries(
        dismissedOpportunities.data.items.map((item) => [item.id, item.note ?? ""])
      )
    );
  }, [dismissedOpportunities.data]);

  const selectedWatchlistSummary =
    watchlists.data?.watchlists.find((item) => item.id === selectedWatchlistId) ?? null;

  const isRefreshing =
    watchlists.isRefreshing ||
    selectedWatchlist.isRefreshing ||
    savedOpportunities.isRefreshing ||
    dismissedOpportunities.isRefreshing;

  const refreshAll = async () => {
    await Promise.all([
      watchlists.refresh(),
      selectedWatchlist.refresh(),
      savedOpportunities.refresh(),
      dismissedOpportunities.refresh()
    ]);
  };

  async function runMutation(
    action: () => Promise<void>,
    successMessage: string
  ) {
    setIsSubmitting(true);

    try {
      await action();
      setFeedback({ tone: "success", message: successMessage });
    } catch (error) {
      setFeedback({ tone: "error", message: getErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  }

  const watchlistRows = useMemo(() => {
    if (!selectedWatchlist.data) {
      return [];
    }

    return selectedWatchlist.data.items.map((item) => ({
      symbol: (
        <div className="space-y-1">
          <p className="font-semibold text-white">{item.symbol}</p>
          <p className="text-xs text-slate-500">Added {formatTimestamp(item.added_at)}</p>
        </div>
      ),
      price:
        item.snapshot?.price !== null && item.snapshot?.price !== undefined
          ? formatCurrency(item.snapshot.price)
          : "--",
      change:
        item.snapshot?.change_percent !== null && item.snapshot?.change_percent !== undefined ? (
          <span
            className={
              item.snapshot.change_percent >= 0 ? "text-success" : "text-danger"
            }
          >
            {formatSignedPercent(item.snapshot.change_percent)}
          </span>
        ) : (
          "--"
        ),
      sentiment:
        item.snapshot?.sentiment_score !== null && item.snapshot?.sentiment_score !== undefined ? (
          <Badge tone={getSentimentTone(item.snapshot.sentiment_score)}>
            {item.snapshot.sentiment_score}
          </Badge>
        ) : (
          <Badge tone="neutral">No signal</Badge>
        ),
      score:
        item.snapshot?.score !== null && item.snapshot?.score !== undefined ? (
          <span className="font-semibold text-white">{item.snapshot.score}</span>
        ) : (
          "--"
        ),
      sector: item.snapshot?.sector ?? "--",
      note: (
        <div className="flex min-w-[240px] items-center gap-2">
          <input
            value={itemNotes[item.id] ?? ""}
            onChange={(event) =>
              setItemNotes((current) => ({ ...current, [item.id]: event.target.value }))
            }
            placeholder="Optional research note"
            className={inputClassName}
          />
          <button
            type="button"
            className={actionButtonClassName}
            disabled={isSubmitting}
            onClick={() =>
              void runMutation(
                async () => {
                  if (!selectedWatchlistId) {
                    return;
                  }

                  await updateWatchlistItem(selectedWatchlistId, item.id, {
                    note: itemNotes[item.id] || null
                  });
                  await selectedWatchlist.refresh();
                },
                `${item.symbol} note updated.`
              )
            }
          >
            Save
          </button>
        </div>
      ),
      actions: (
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-danger transition hover:bg-danger/15"
          disabled={isSubmitting}
          onClick={() =>
            void runMutation(
              async () => {
                if (!selectedWatchlistId) {
                  return;
                }

                await deleteWatchlistItem(selectedWatchlistId, item.id);
                await Promise.all([watchlists.refresh(), selectedWatchlist.refresh()]);
              },
              `${item.symbol} removed from the watchlist.`
            )
          }
        >
          <Trash2 className="h-3.5 w-3.5" />
          Remove
        </button>
      )
    }));
  }, [isSubmitting, itemNotes, selectedWatchlist, selectedWatchlist.data, selectedWatchlistId, watchlists]);

  const savedRows = useMemo(
    () =>
      (savedOpportunities.data?.items ?? []).map((item) => ({
        symbol: (
          <div className="space-y-1">
            <p className="font-semibold text-white">{item.symbol}</p>
            <p className="text-xs text-slate-500">{item.name}</p>
          </div>
        ),
        context: (
          <div className="max-w-[320px] space-y-2">
            <div className="flex flex-wrap gap-2">
              <Badge tone="info">{item.setup_type}</Badge>
              <Badge tone="success">Score {item.score}</Badge>
            </div>
            <p className="text-sm leading-6 text-slate-400">{item.explanation}</p>
          </div>
        ),
        note: (
          <div className="flex min-w-[240px] items-center gap-2">
            <input
              value={savedNotes[item.id] ?? ""}
              onChange={(event) =>
                setSavedNotes((current) => ({ ...current, [item.id]: event.target.value }))
              }
              placeholder="Why is this still interesting?"
              className={inputClassName}
            />
            <button
              type="button"
              className={actionButtonClassName}
              disabled={isSubmitting}
              onClick={() =>
                void runMutation(
                  async () => {
                    await updateSavedOpportunity(item.id, {
                      note: savedNotes[item.id] || null
                    });
                    await savedOpportunities.refresh();
                  },
                  `${item.symbol} note updated.`
                )
              }
            >
              Save
            </button>
          </div>
        ),
        saved: formatTimestamp(item.saved_at ?? item.source_timestamp)
      })),
    [isSubmitting, savedNotes, savedOpportunities]
  );

  const dismissedRows = useMemo(
    () =>
      (dismissedOpportunities.data?.items ?? []).map((item) => ({
        symbol: (
          <div className="space-y-1">
            <p className="font-semibold text-white">{item.symbol}</p>
            <p className="text-xs text-slate-500">{item.name}</p>
          </div>
        ),
        context: (
          <div className="max-w-[320px] space-y-2">
            <div className="flex flex-wrap gap-2">
              <Badge tone="warning">{item.setup_type}</Badge>
              <Badge tone="neutral">Score {item.score}</Badge>
            </div>
            <p className="text-sm leading-6 text-slate-400">{item.explanation}</p>
          </div>
        ),
        note: (
          <div className="flex min-w-[240px] items-center gap-2">
            <input
              value={dismissedNotes[item.id] ?? ""}
              onChange={(event) =>
                setDismissedNotes((current) => ({
                  ...current,
                  [item.id]: event.target.value
                }))
              }
              placeholder="What invalidated the setup?"
              className={inputClassName}
            />
            <button
              type="button"
              className={actionButtonClassName}
              disabled={isSubmitting}
              onClick={() =>
                void runMutation(
                  async () => {
                    await updateDismissedOpportunity(item.id, {
                      note: dismissedNotes[item.id] || null
                    });
                    await dismissedOpportunities.refresh();
                  },
                  `${item.symbol} dismissal note updated.`
                )
              }
            >
              Save
            </button>
          </div>
        ),
        dismissed: formatTimestamp(item.dismissed_at ?? item.source_timestamp)
      })),
    [dismissedNotes, dismissedOpportunities, isSubmitting]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curated Lists"
        title="Watchlists and opportunity states"
        description="Watchlists are now persistent research workspaces with live snapshot enrichment, while saved and dismissed opportunity states help the desk separate durable ideas from rejected setups."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="info">
              {(watchlists.data?.watchlists.length ?? 0).toString()} watchlists
            </Badge>
            <RefreshButton onClick={() => void refreshAll()} isRefreshing={isRefreshing} />
          </div>
        }
      />

      {feedback ? (
        <FeedbackNotice
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[320px,1fr]">
        <SectionCard
          title="Watchlists"
          description="Create named lists for themes, catalysts, or active trade prep. One default watchlist is always kept available."
          headerSlot={
            watchlists.data?.watchlists.some((item) => item.is_default) ? (
              <Badge tone="success">Default ready</Badge>
            ) : null
          }
        >
          {watchlists.isLoading && !watchlists.data ? (
            <LoadingState label="Loading watchlists..." />
          ) : watchlists.error ? (
            <ErrorState message={watchlists.error} onRetry={() => void watchlists.refresh()} />
          ) : (
            <div className="space-y-4">
              <div className="space-y-3 rounded-2xl border border-border/60 bg-background/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Create watchlist
                </p>
                <input
                  value={newWatchlistName}
                  onChange={(event) => setNewWatchlistName(event.target.value)}
                  placeholder="Semiconductors focus"
                  className={inputClassName}
                />
                <button
                  type="button"
                  className={`${actionButtonClassName} w-full`}
                  disabled={isSubmitting || !newWatchlistName.trim()}
                  onClick={() =>
                    void runMutation(
                      async () => {
                        const created = await createWatchlist({
                          name: newWatchlistName.trim()
                        });
                        setNewWatchlistName("");
                        await watchlists.refresh();
                        setSelectedWatchlistId(created.id);
                      },
                      "Watchlist created."
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create
                </button>
              </div>

              <div className="space-y-3">
                {(watchlists.data?.watchlists ?? []).map((item) => {
                  const isSelected = item.id === selectedWatchlistId;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 transition ${
                        isSelected
                          ? "border-accent/40 bg-accent/10"
                          : "border-border/60 bg-background/35"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          className="flex-1 text-left"
                          onClick={() => setSelectedWatchlistId(item.id)}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-white">{item.name}</p>
                            {item.is_default ? <Badge tone="success">Default</Badge> : null}
                          </div>
                          <p className="mt-2 text-sm text-slate-400">
                            {item.item_count} tracked symbol{item.item_count === 1 ? "" : "s"}
                          </p>
                        </button>
                        <button
                          type="button"
                          className="rounded-xl border border-danger/30 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-danger transition hover:bg-danger/10"
                          disabled={isSubmitting}
                          onClick={() =>
                            void runMutation(
                              async () => {
                                await deleteWatchlist(item.id);
                                if (selectedWatchlistId === item.id) {
                                  setSelectedWatchlistId(null);
                                }
                                await watchlists.refresh();
                              },
                              `${item.name} deleted.`
                            )
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title={selectedWatchlist.data?.name ?? "Selected watchlist"}
          description="Track symbols with notes and current research context from the same provider-backed snapshot layer used elsewhere in the platform."
          headerSlot={
            selectedWatchlistSummary ? (
              <div className="flex flex-wrap gap-2">
                {selectedWatchlistSummary.is_default ? (
                  <Badge tone="success">Default watchlist</Badge>
                ) : null}
                <Badge tone="info">
                  {selectedWatchlistSummary.item_count} symbols
                </Badge>
              </div>
            ) : null
          }
        >
          {!selectedWatchlistId ? (
            <EmptyState
              title="No watchlist selected"
              description="Choose a watchlist from the left or create a new one to start tracking symbols."
            />
          ) : selectedWatchlist.isLoading && !selectedWatchlist.data ? (
            <LoadingState label="Loading selected watchlist..." />
          ) : selectedWatchlist.error ? (
            <ErrorState
              message={selectedWatchlist.error}
              onRetry={() => void selectedWatchlist.refresh()}
            />
          ) : selectedWatchlist.data ? (
            <div className="space-y-5">
              <div className="grid gap-4 xl:grid-cols-[1fr,1fr]">
                <div className="space-y-3 rounded-2xl border border-border/60 bg-background/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Rename watchlist
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={renameWatchlistName}
                      onChange={(event) => setRenameWatchlistName(event.target.value)}
                      className={inputClassName}
                    />
                    <button
                      type="button"
                      className={actionButtonClassName}
                      disabled={
                        isSubmitting ||
                        !renameWatchlistName.trim() ||
                        renameWatchlistName.trim() === selectedWatchlist.data.name
                      }
                      onClick={() =>
                        void runMutation(
                          async () => {
                            if (!selectedWatchlist.data) {
                              return;
                            }

                            await updateWatchlist(selectedWatchlist.data.id, {
                              name: renameWatchlistName.trim()
                            });
                            await Promise.all([
                              watchlists.refresh(),
                              selectedWatchlist.refresh()
                            ]);
                          },
                          "Watchlist renamed."
                        )
                      }
                    >
                      <PencilLine className="h-3.5 w-3.5" />
                      Rename
                    </button>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-border/60 bg-background/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Add symbol
                  </p>
                  <div className="grid gap-2 md:grid-cols-[0.8fr,1.2fr,auto]">
                    <input
                      value={symbolInput}
                      onChange={(event) => setSymbolInput(event.target.value.toUpperCase())}
                      placeholder="NVDA"
                      className={inputClassName}
                    />
                    <input
                      value={noteInput}
                      onChange={(event) => setNoteInput(event.target.value)}
                      placeholder="Optional thesis note"
                      className={inputClassName}
                    />
                    <button
                      type="button"
                      className={actionButtonClassName}
                      disabled={isSubmitting || !symbolInput.trim()}
                      onClick={() =>
                        void runMutation(
                          async () => {
                            if (!selectedWatchlist.data) {
                              return;
                            }

                            await addWatchlistItem(selectedWatchlist.data.id, {
                              symbol: symbolInput.trim(),
                              note: noteInput.trim() || null
                            });
                            setSymbolInput("");
                            setNoteInput("");
                            await Promise.all([
                              watchlists.refresh(),
                              selectedWatchlist.refresh()
                            ]);
                          },
                          `${symbolInput.trim().toUpperCase()} added to the watchlist.`
                        )
                      }
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {selectedWatchlist.data.items.length ? (
                <DataTable
                  columns={[
                    { key: "symbol", header: "Symbol" },
                    { key: "price", header: "Price" },
                    { key: "change", header: "Daily %" },
                    { key: "sentiment", header: "Sentiment" },
                    { key: "score", header: "Score" },
                    { key: "sector", header: "Sector" },
                    { key: "note", header: "Note" },
                    { key: "actions", header: "Actions", className: "whitespace-nowrap" }
                  ]}
                  rows={watchlistRows}
                />
              ) : (
                <EmptyState
                  title="No symbols in this watchlist"
                  description="Add a symbol to begin tracking live snapshot context and opportunity scoring from the current provider."
                />
              )}
            </div>
          ) : null}
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title="Saved opportunities"
          description="These names were promoted into the desk's active research list, with notes preserved alongside the snapshot captured at save time."
          headerSlot={<Badge tone="success">{savedRows.length} saved</Badge>}
        >
          {savedOpportunities.isLoading && !savedOpportunities.data ? (
            <LoadingState label="Loading saved opportunities..." />
          ) : savedOpportunities.error ? (
            <ErrorState
              message={savedOpportunities.error}
              onRetry={() => void savedOpportunities.refresh()}
            />
          ) : savedRows.length ? (
            <DataTable
              columns={[
                { key: "symbol", header: "Symbol" },
                { key: "context", header: "Context" },
                { key: "note", header: "Note" },
                { key: "saved", header: "Saved", className: "whitespace-nowrap" }
              ]}
              rows={savedRows}
            />
          ) : (
            <EmptyState
              title="No saved opportunities yet"
              description="Use the Save action from the dashboard, scanner, or signals view to populate this list."
            />
          )}
        </SectionCard>

        <SectionCard
          title="Dismissed opportunities"
          description="Dismissed names stay visible so the desk can remember what was rejected and why, instead of recycling stale setups."
          headerSlot={<Badge tone="warning">{dismissedRows.length} dismissed</Badge>}
        >
          {dismissedOpportunities.isLoading && !dismissedOpportunities.data ? (
            <LoadingState label="Loading dismissed opportunities..." />
          ) : dismissedOpportunities.error ? (
            <ErrorState
              message={dismissedOpportunities.error}
              onRetry={() => void dismissedOpportunities.refresh()}
            />
          ) : dismissedRows.length ? (
            <DataTable
              columns={[
                { key: "symbol", header: "Symbol" },
                { key: "context", header: "Context" },
                { key: "note", header: "Note" },
                { key: "dismissed", header: "Dismissed", className: "whitespace-nowrap" }
              ]}
              rows={dismissedRows}
            />
          ) : (
            <EmptyState
              title="No dismissed opportunities yet"
              description="Use the Dismiss action from discovery pages to keep a record of invalid or low-conviction setups."
            />
          )}
        </SectionCard>
      </div>
    </div>
  );
}
