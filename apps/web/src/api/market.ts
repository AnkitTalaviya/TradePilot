import { apiFetch } from "@/api/client";
import type { MarketCapBucket, MarketStatus, RiskRegime } from "@/api/types";

export interface MarketIndexSnapshot {
  price: number;
  change: number;
  change_percent: number;
}

export interface MarketOverviewResponse {
  market_status: MarketStatus;
  timestamp: string;
  indices: {
    SPY: MarketIndexSnapshot;
    QQQ: MarketIndexSnapshot;
    DIA: MarketIndexSnapshot;
    IWM: MarketIndexSnapshot;
  };
  breadth: {
    advancers: number;
    decliners: number;
    unchanged: number;
  };
  volatility_proxy: {
    symbol: string;
    value: number;
    change_percent: number;
  };
  top_sector_today: string;
  risk_regime: RiskRegime;
}

export interface MarketMover {
  symbol: string;
  name: string;
  price: number;
  change_percent: number;
  volume: number;
  relative_volume: number;
  sector: string;
  market_cap_bucket: MarketCapBucket;
}

export interface MarketMoversResponse {
  timestamp: string;
  top_gainers: MarketMover[];
  top_losers: MarketMover[];
  most_active: MarketMover[];
}

export function fetchMarketOverview() {
  return apiFetch<MarketOverviewResponse>("/market/overview");
}

export function fetchMarketMovers() {
  return apiFetch<MarketMoversResponse>("/market/movers");
}
