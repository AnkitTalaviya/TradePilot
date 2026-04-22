import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardPage } from "@/pages/dashboard-page";
import { MarketScannerPage } from "@/pages/market-scanner-page";
import { NewsIntelligencePage } from "@/pages/news-intelligence-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { PaperTradingPage } from "@/pages/paper-trading-page";
import { SettingsPage } from "@/pages/settings-page";
import { SignalsPage } from "@/pages/signals-page";
import { WatchlistPage } from "@/pages/watchlist-page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <DashboardPage />
      },
      {
        path: "scanner",
        element: <MarketScannerPage />
      },
      {
        path: "news",
        element: <NewsIntelligencePage />
      },
      {
        path: "watchlist",
        element: <WatchlistPage />
      },
      {
        path: "signals",
        element: <SignalsPage />
      },
      {
        path: "paper-trading",
        element: <PaperTradingPage />
      },
      {
        path: "settings",
        element: <SettingsPage />
      },
      {
        path: "*",
        element: <NotFoundPage />
      }
    ]
  }
]);
