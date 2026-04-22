import { apiFetch } from "@/api/client";
import type { SetupType } from "@/api/types";

export interface ScannerCandidate {
  symbol: string;
  name: string;
  price: number;
  change_percent: number;
  volume: number;
  relative_volume: number;
  sentiment_score: number;
  setup_type: SetupType;
  score: number;
  has_news: boolean;
  sector: string;
}

export interface ScannerCandidatesResponse {
  timestamp: string;
  items: ScannerCandidate[];
}

export function fetchScannerCandidates() {
  return apiFetch<ScannerCandidatesResponse>("/scanner/candidates");
}
