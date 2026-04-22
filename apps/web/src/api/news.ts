import { apiFetch } from "@/api/client";
import type { CatalystType, SentimentLabel } from "@/api/types";

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  published_at: string;
  summary: string;
  related_symbols: string[];
  sentiment: SentimentLabel;
  sentiment_score: number;
  catalyst_type: CatalystType;
}

export interface NewsLatestResponse {
  timestamp: string;
  items: NewsItem[];
}

export function fetchLatestNews() {
  return apiFetch<NewsLatestResponse>("/news/latest");
}
