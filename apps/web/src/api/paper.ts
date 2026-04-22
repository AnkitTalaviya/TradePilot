import type { PaperOrderSide, PaperPositionStatus } from "@/api/types";
import { apiFetch } from "@/api/client";

export interface PaperSummary {
  account_id: string;
  account_name: string;
  starting_cash: number;
  cash_balance: number;
  equity: number;
  realized_pnl: number;
  unrealized_pnl: number;
  total_return_percent: number;
  open_positions: number;
  closed_positions: number;
  orders_count: number;
  timestamp: string;
}

export interface PaperPosition {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  average_entry_price: number;
  last_price: number | null;
  market_value: number;
  realized_pnl: number;
  unrealized_pnl: number;
  status: PaperPositionStatus;
  opened_at: string;
  closed_at: string | null;
}

export interface PaperPositionsResponse {
  timestamp: string;
  open_positions: PaperPosition[];
  closed_positions: PaperPosition[];
}

export interface PaperOrder {
  id: string;
  symbol: string;
  name: string;
  side: PaperOrderSide;
  quantity: number;
  executed_price: number;
  gross_value: number;
  realized_pnl: number;
  note: string | null;
  executed_at: string;
}

export interface PaperOrdersResponse {
  timestamp: string;
  items: PaperOrder[];
}

export interface PaperOrderPayload {
  symbol: string;
  quantity: number;
  note?: string | null;
}

export interface PaperOrderPlacementResponse {
  message: string;
  order: PaperOrder;
  summary: PaperSummary;
}

export function fetchPaperSummary() {
  return apiFetch<PaperSummary>("/paper/summary");
}

export function fetchPaperPositions() {
  return apiFetch<PaperPositionsResponse>("/paper/positions");
}

export function fetchPaperOrders() {
  return apiFetch<PaperOrdersResponse>("/paper/orders");
}

export function placeBuyOrder(payload: PaperOrderPayload) {
  return apiFetch<PaperOrderPlacementResponse>("/paper/orders/buy", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function placeSellOrder(payload: PaperOrderPayload) {
  return apiFetch<PaperOrderPlacementResponse>("/paper/orders/sell", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
