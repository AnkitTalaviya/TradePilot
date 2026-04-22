import { apiFetch } from "@/api/client";
import type { SetupType } from "@/api/types";

export interface OpportunityItem {
  symbol: string;
  name: string;
  score: number;
  rank: number;
  setup_type: SetupType;
  sentiment_score: number;
  momentum_score: number;
  volume_score: number;
  sector_strength_score: number;
  risk_score: number;
  explanation: string;
  key_reasons: string[];
  warning_flags: string[];
  confidence: number;
}

export interface TopOpportunitiesResponse {
  timestamp: string;
  items: OpportunityItem[];
}

export function fetchTopOpportunities() {
  return apiFetch<TopOpportunitiesResponse>("/opportunities/top");
}
