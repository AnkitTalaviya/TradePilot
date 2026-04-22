import { apiFetch } from "@/api/client";

export interface WatchlistSummary {
  id: string;
  name: string;
  is_default: boolean;
  item_count: number;
  created_at: string;
  updated_at: string;
}

export interface WatchlistItemSnapshot {
  price: number | null;
  change_percent: number | null;
  sentiment_score: number | null;
  score: number | null;
  sector: string | null;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  added_at: string;
  note: string | null;
  snapshot: WatchlistItemSnapshot | null;
}

export interface WatchlistDetail {
  id: string;
  name: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  items: WatchlistItem[];
}

export interface WatchlistsResponse {
  timestamp: string;
  watchlists: WatchlistSummary[];
}

export interface WatchlistPayload {
  name: string;
}

export interface WatchlistItemPayload {
  symbol: string;
  note?: string | null;
}

export interface WatchlistItemUpdatePayload {
  note?: string | null;
}

export interface OperationStatusResponse {
  success: boolean;
  message: string;
}

export function fetchWatchlists() {
  return apiFetch<WatchlistsResponse>("/watchlists");
}

export function fetchWatchlist(watchlistId: string) {
  return apiFetch<WatchlistDetail>(`/watchlists/${watchlistId}`);
}

export function createWatchlist(payload: WatchlistPayload) {
  return apiFetch<WatchlistDetail>("/watchlists", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateWatchlist(watchlistId: string, payload: WatchlistPayload) {
  return apiFetch<WatchlistDetail>(`/watchlists/${watchlistId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function deleteWatchlist(watchlistId: string) {
  return apiFetch<OperationStatusResponse>(`/watchlists/${watchlistId}`, {
    method: "DELETE"
  });
}

export function addWatchlistItem(watchlistId: string, payload: WatchlistItemPayload) {
  return apiFetch<WatchlistDetail>(`/watchlists/${watchlistId}/items`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateWatchlistItem(
  watchlistId: string,
  itemId: string,
  payload: WatchlistItemUpdatePayload
) {
  return apiFetch<WatchlistItem>(`/watchlists/${watchlistId}/items/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function deleteWatchlistItem(watchlistId: string, itemId: string) {
  return apiFetch<OperationStatusResponse>(`/watchlists/${watchlistId}/items/${itemId}`, {
    method: "DELETE"
  });
}
