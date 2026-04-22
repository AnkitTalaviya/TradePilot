export type AppRoute =
  | "/"
  | "/scanner"
  | "/news"
  | "/watchlist"
  | "/signals"
  | "/paper-trading"
  | "/settings";

export type NavigationIcon =
  | "dashboard"
  | "radar"
  | "newspaper"
  | "star"
  | "signal"
  | "wallet"
  | "settings";

export interface NavigationItem {
  title: string;
  path: AppRoute;
  description: string;
  icon: NavigationIcon;
}

export const navigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    path: "/",
    description: "Platform health, realtime status, and research posture.",
    icon: "dashboard"
  },
  {
    title: "Market Scanner",
    path: "/scanner",
    description: "Universe filters, ranking inputs, and scan queue orchestration.",
    icon: "radar"
  },
  {
    title: "News Intelligence",
    path: "/news",
    description: "Source ingestion, sentiment pipelines, and narrative review.",
    icon: "newspaper"
  },
  {
    title: "Watchlist",
    path: "/watchlist",
    description: "Analyst-curated symbols, alerts, and conviction tracking.",
    icon: "star"
  },
  {
    title: "Signals",
    path: "/signals",
    description: "Explainable opportunity ranking and confidence inspection.",
    icon: "signal"
  },
  {
    title: "Paper Trading",
    path: "/paper-trading",
    description: "Simulation workflows, execution rules, and portfolio review.",
    icon: "wallet"
  },
  {
    title: "Settings",
    path: "/settings",
    description: "Runtime endpoints, feature toggles, and environment metadata.",
    icon: "settings"
  }
];
