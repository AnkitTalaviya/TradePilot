import type { SetupType } from "@/api/types";
import { apiFetch } from "@/api/client";

export interface OpportunityActionItem {
  id: string;
  symbol: string;
  name: string;
  score: number;
  setup_type: SetupType;
  explanation: string;
  note: string | null;
  source_timestamp: string;
  saved_at?: string | null;
  dismissed_at?: string | null;
}

export interface OpportunityActionsResponse {
  timestamp: string;
  items: OpportunityActionItem[];
}

export interface OpportunityActionPayload {
  note?: string | null;
}

export function fetchSavedOpportunities() {
  return apiFetch<OpportunityActionsResponse>("/opportunities/saved");
}

export function fetchDismissedOpportunities() {
  return apiFetch<OpportunityActionsResponse>("/opportunities/dismissed");
}

export function saveOpportunity(symbol: string, payload: OpportunityActionPayload = {}) {
  return apiFetch<OpportunityActionItem>(`/opportunities/${symbol}/save`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function dismissOpportunity(symbol: string, payload: OpportunityActionPayload = {}) {
  return apiFetch<OpportunityActionItem>(`/opportunities/${symbol}/dismiss`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateSavedOpportunity(id: string, payload: OpportunityActionPayload) {
  return apiFetch<OpportunityActionItem>(`/opportunities/saved/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function updateDismissedOpportunity(id: string, payload: OpportunityActionPayload) {
  return apiFetch<OpportunityActionItem>(`/opportunities/dismissed/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}
