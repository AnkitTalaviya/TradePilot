import { useState } from "react";
import {
  BriefcaseBusiness,
  CircleDollarSign,
  Percent,
  Sigma,
  Wallet
} from "lucide-react";
import { placeBuyOrder, placeSellOrder } from "@/api/paper";
import type { PaperOrderSide } from "@/api/types";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { StatCard } from "@/components/cards/stat-card";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FeedbackNotice } from "@/components/ui/feedback-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { RefreshButton } from "@/components/ui/refresh-button";
import { usePaperOrders } from "@/hooks/use-paper-orders";
import { usePaperPositions } from "@/hooks/use-paper-positions";
import { usePaperSummary } from "@/hooks/use-paper-summary";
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
  "inline-flex items-center justify-center rounded-xl border border-border/70 bg-background/50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 transition hover:border-accent/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected request error.";
}

function formatSignedCurrency(value: number) {
  if (value === 0) {
    return formatCurrency(0);
  }

  return `${value > 0 ? "+" : "-"}${formatCurrency(Math.abs(value))}`;
}

export function PaperTradingPage() {
  const summary = usePaperSummary();
  const positions = usePaperPositions();
  const orders = usePaperOrders();

  const [symbol, setSymbol] = useState("NVDA");
  const [side, setSide] = useState<PaperOrderSide>("buy");
  const [quantity, setQuantity] = useState("10");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const isRefreshing =
    summary.isRefreshing || positions.isRefreshing || orders.isRefreshing;

  const refreshAll = async () => {
    await Promise.all([summary.refresh(), positions.refresh(), orders.refresh()]);
  };

  async function submitOrder() {
    const normalizedSymbol = symbol.trim().toUpperCase();
    const parsedQuantity = Number.parseInt(quantity, 10);

    if (!normalizedSymbol) {
      setFeedback({ tone: "error", message: "Please enter a symbol." });
      return;
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      setFeedback({ tone: "error", message: "Quantity must be a positive whole number." });
      return;
    }

    setIsSubmitting(true);

    try {
      const response =
        side === "buy"
          ? await placeBuyOrder({
              symbol: normalizedSymbol,
              quantity: parsedQuantity,
              note: note.trim() || null
            })
          : await placeSellOrder({
              symbol: normalizedSymbol,
              quantity: parsedQuantity,
              note: note.trim() || null
            });

      setNote("");
      setFeedback({
        tone: "success",
        message: `${response.message} Equity now sits at ${formatCurrency(
          response.summary.equity
        )}.`
      });

      await refreshAll();
    } catch (error) {
      setFeedback({ tone: "error", message: getErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  }

  const hasInitialError =
    (summary.error && !summary.data) ||
    (positions.error && !positions.data) ||
    (orders.error && !orders.data);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Simulation"
        title="Paper trading and portfolio state"
        description="The platform now keeps a persistent paper account with deterministic market buy and sell simulation, open and closed positions, and a full order log tied to the same provider-backed price universe."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {summary.data ? (
              <Badge tone="info">
                {summary.data.open_positions} open / {summary.data.orders_count} orders
              </Badge>
            ) : null}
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

      {summary.isLoading && !summary.data ? (
        <LoadingState label="Loading paper account summary..." />
      ) : hasInitialError ? (
        <ErrorState
          message={summary.error ?? positions.error ?? orders.error ?? "Unable to load paper trading data."}
          onRetry={() => void refreshAll()}
        />
      ) : (
        <>
          {summary.data ? (
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              <StatCard
                label="Cash"
                value={formatCurrency(summary.data.cash_balance)}
                helper="Available buying power for the next simulated trade."
                indicator={<Wallet className="h-8 w-8 text-info" />}
              />
              <StatCard
                label="Equity"
                value={formatCurrency(summary.data.equity)}
                helper="Cash plus mark-to-market value of open positions."
                indicator={<BriefcaseBusiness className="h-8 w-8 text-success" />}
              />
              <StatCard
                label="Realized PnL"
                value={formatSignedCurrency(summary.data.realized_pnl)}
                helper="Closed trade performance captured in the account ledger."
                indicator={<CircleDollarSign className="h-8 w-8 text-warning" />}
              />
              <StatCard
                label="Unrealized PnL"
                value={formatSignedCurrency(summary.data.unrealized_pnl)}
                helper="Live mark-to-market performance of currently open positions."
                indicator={<Sigma className="h-8 w-8 text-info" />}
              />
              <StatCard
                label="Total Return"
                value={formatSignedPercent(summary.data.total_return_percent)}
                helper="Total account return since the paper account was created."
                indicator={<Percent className="h-8 w-8 text-success" />}
              />
            </section>
          ) : null}

          <div className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
            <SectionCard
              title="Trade ticket"
              description="Submit deterministic market buys and sells against the active mock provider price snapshot. The backend validates cash and position size before execution."
            >
              <div className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <label className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Symbol
                    </span>
                    <input
                      value={symbol}
                      onChange={(event) => setSymbol(event.target.value.toUpperCase())}
                      placeholder="NVDA"
                      className={inputClassName}
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Side
                    </span>
                    <select
                      value={side}
                      onChange={(event) => setSide(event.target.value as PaperOrderSide)}
                      className={inputClassName}
                    >
                      <option value="buy">Buy</option>
                      <option value="sell">Sell</option>
                    </select>
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Quantity
                    </span>
                    <input
                      value={quantity}
                      onChange={(event) => setQuantity(event.target.value)}
                      inputMode="numeric"
                      className={inputClassName}
                    />
                  </label>
                </div>

                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Note
                  </span>
                  <input
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Reason for entry, exit, or trim"
                    className={inputClassName}
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="max-w-2xl text-sm leading-6 text-slate-400">
                    Orders execute at the current mock snapshot price so paper results stay
                    explainable and deterministic during development.
                  </p>
                  <button
                    type="button"
                    className={actionButtonClassName}
                    disabled={isSubmitting}
                    onClick={() => void submitOrder()}
                  >
                    {isSubmitting ? "Submitting..." : `Submit ${side} order`}
                  </button>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Account posture"
              description="Quick read on the current paper account before adding or trimming exposure."
              headerSlot={summary.data ? <Badge tone="success">{summary.data.account_name}</Badge> : null}
            >
              {summary.data ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      Open positions
                    </p>
                    <p className="mt-2 font-display text-3xl font-semibold text-white">
                      {summary.data.open_positions}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      Active positions contributing live mark-to-market PnL.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      Closed positions
                    </p>
                    <p className="mt-2 font-display text-3xl font-semibold text-white">
                      {summary.data.closed_positions}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      Positions fully exited and retained in the ledger.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      Starting cash
                    </p>
                    <p className="mt-2 font-display text-2xl font-semibold text-white">
                      {formatCurrency(summary.data.starting_cash)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      Last updated
                    </p>
                    <p className="mt-2 font-display text-2xl font-semibold text-white">
                      {formatTimestamp(summary.data.timestamp)}
                    </p>
                  </div>
                </div>
              ) : null}
            </SectionCard>
          </div>

          <SectionCard
            title="Open positions"
            description="Current holdings with live provider mark-to-market values and realized versus unrealized PnL."
            headerSlot={
              positions.data ? (
                <Badge tone="info">{positions.data.open_positions.length} open</Badge>
              ) : null
            }
          >
            {positions.isLoading && !positions.data ? (
              <LoadingState label="Loading open positions..." />
            ) : positions.error ? (
              <ErrorState message={positions.error} onRetry={() => void positions.refresh()} />
            ) : positions.data && positions.data.open_positions.length ? (
              <DataTable
                columns={[
                  { key: "symbol", header: "Symbol" },
                  { key: "quantity", header: "Quantity" },
                  { key: "entry", header: "Avg entry" },
                  { key: "last", header: "Last price" },
                  { key: "marketValue", header: "Market value" },
                  { key: "realized", header: "Realized PnL" },
                  { key: "unrealized", header: "Unrealized PnL" }
                ]}
                rows={positions.data.open_positions.map((item) => ({
                  symbol: (
                    <div className="space-y-1">
                      <p className="font-semibold text-white">{item.symbol}</p>
                      <p className="text-xs text-slate-500">{item.name}</p>
                    </div>
                  ),
                  quantity: item.quantity.toString(),
                  entry: formatCurrency(item.average_entry_price),
                  last: item.last_price !== null ? formatCurrency(item.last_price) : "--",
                  marketValue: formatCurrency(item.market_value),
                  realized: (
                    <span
                      className={
                        item.realized_pnl >= 0 ? "text-success" : "text-danger"
                      }
                    >
                      {formatSignedCurrency(item.realized_pnl)}
                    </span>
                  ),
                  unrealized: (
                    <span
                      className={
                        item.unrealized_pnl >= 0 ? "text-success" : "text-danger"
                      }
                    >
                      {formatSignedCurrency(item.unrealized_pnl)}
                    </span>
                  )
                }))}
              />
            ) : (
              <EmptyState
                title="No open positions"
                description="Submit a paper buy order to create the first simulated position."
              />
            )}
          </SectionCard>

          <div className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
            <SectionCard
              title="Closed positions"
              description="Fully exited positions remain visible so trade outcomes can be reviewed without losing context."
              headerSlot={
                positions.data ? (
                  <Badge tone="neutral">{positions.data.closed_positions.length} closed</Badge>
                ) : null
              }
            >
              {positions.isLoading && !positions.data ? (
                <LoadingState label="Loading closed positions..." />
              ) : positions.error ? (
                <ErrorState message={positions.error} onRetry={() => void positions.refresh()} />
              ) : positions.data && positions.data.closed_positions.length ? (
                <DataTable
                  columns={[
                    { key: "symbol", header: "Symbol" },
                    { key: "quantity", header: "Final size" },
                    { key: "entry", header: "Avg entry" },
                    { key: "realized", header: "Realized PnL" },
                    { key: "closed", header: "Closed" }
                  ]}
                  rows={positions.data.closed_positions.map((item) => ({
                    symbol: (
                      <div className="space-y-1">
                        <p className="font-semibold text-white">{item.symbol}</p>
                        <p className="text-xs text-slate-500">{item.name}</p>
                      </div>
                    ),
                    quantity: item.quantity.toString(),
                    entry: formatCurrency(item.average_entry_price),
                    realized: (
                      <span
                        className={
                          item.realized_pnl >= 0 ? "text-success" : "text-danger"
                        }
                      >
                        {formatSignedCurrency(item.realized_pnl)}
                      </span>
                    ),
                    closed: item.closed_at ? formatTimestamp(item.closed_at) : "--"
                  }))}
                />
              ) : (
                <EmptyState
                  title="No closed positions yet"
                  description="Closed trades will appear here after a position is fully exited."
                />
              )}
            </SectionCard>

            <SectionCard
              title="Order history"
              description="Every simulated order is stored in the ledger with side, execution price, gross value, and realized PnL when applicable."
              headerSlot={
                orders.data ? <Badge tone="info">{orders.data.items.length} orders</Badge> : null
              }
            >
              {orders.isLoading && !orders.data ? (
                <LoadingState label="Loading order history..." />
              ) : orders.error ? (
                <ErrorState message={orders.error} onRetry={() => void orders.refresh()} />
              ) : orders.data && orders.data.items.length ? (
                <DataTable
                  columns={[
                    { key: "symbol", header: "Symbol" },
                    { key: "side", header: "Side" },
                    { key: "quantity", header: "Quantity" },
                    { key: "price", header: "Price" },
                    { key: "gross", header: "Gross value" },
                    { key: "realized", header: "Realized PnL" },
                    { key: "executed", header: "Executed" }
                  ]}
                  rows={orders.data.items.map((item) => ({
                    symbol: (
                      <div className="space-y-1">
                        <p className="font-semibold text-white">{item.symbol}</p>
                        <p className="text-xs text-slate-500">{item.name}</p>
                      </div>
                    ),
                    side: (
                      <Badge tone={item.side === "buy" ? "success" : "warning"}>
                        {item.side}
                      </Badge>
                    ),
                    quantity: item.quantity.toString(),
                    price: formatCurrency(item.executed_price),
                    gross: formatCurrency(item.gross_value),
                    realized: (
                      <span
                        className={
                          item.realized_pnl >= 0 ? "text-success" : "text-danger"
                        }
                      >
                        {formatSignedCurrency(item.realized_pnl)}
                      </span>
                    ),
                    executed: (
                      <div className="space-y-1">
                        <p>{formatTimestamp(item.executed_at)}</p>
                        <p className="text-xs text-slate-500">{item.note ?? "No note"}</p>
                      </div>
                    )
                  }))}
                />
              ) : (
                <EmptyState
                  title="No orders yet"
                  description="Your submitted paper orders will build the trade log here."
                />
              )}
            </SectionCard>
          </div>
        </>
      )}
    </div>
  );
}
