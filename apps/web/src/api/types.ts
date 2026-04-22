export type MarketStatus = "open" | "closed" | "pre-market" | "mock";
export type RiskRegime = "risk-on" | "risk-off" | "mixed";
export type MarketCapBucket = "mega" | "large" | "mid" | "small";
export type SentimentLabel = "bullish" | "bearish" | "neutral";
export type CatalystType =
  | "earnings"
  | "analyst"
  | "macro"
  | "product"
  | "legal"
  | "M&A"
  | "general";

export type SetupType =
  | "Breakout continuation"
  | "Pullback continuation"
  | "Trend continuation"
  | "Relative strength"
  | "Catalyst breakout"
  | "Gap continuation"
  | "Momentum breakout"
  | "Mean reversion watch";

export type PaperOrderSide = "buy" | "sell";
export type PaperPositionStatus = "open" | "closed";
