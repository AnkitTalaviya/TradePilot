import { useState } from "react";
import { dismissOpportunity, saveOpportunity } from "@/api/opportunity-actions";
import { addWatchlistItem } from "@/api/watchlists";
import { useWatchlists } from "@/hooks/use-watchlists";

export interface ActionFeedback {
  tone: "success" | "error" | "info";
  message: string;
}

export function useOpportunityActions() {
  const watchlists = useWatchlists();
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null);

  const defaultWatchlist =
    watchlists.data?.watchlists.find((item) => item.is_default) ??
    watchlists.data?.watchlists[0] ??
    null;

  async function save(symbol: string) {
    try {
      await saveOpportunity(symbol);
      setFeedback({
        tone: "success",
        message: `${symbol} was saved to your opportunity list.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to save opportunity."
      });
    }
  }

  async function dismiss(symbol: string) {
    try {
      await dismissOpportunity(symbol);
      setFeedback({
        tone: "success",
        message: `${symbol} was added to dismissed opportunities.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to dismiss opportunity."
      });
    }
  }

  async function addToDefaultWatchlist(symbol: string) {
    if (!defaultWatchlist) {
      setFeedback({
        tone: "error",
        message: "No default watchlist is available yet."
      });
      return;
    }

    try {
      await addWatchlistItem(defaultWatchlist.id, { symbol });
      await watchlists.refresh();
      setFeedback({
        tone: "success",
        message: `${symbol} was added to ${defaultWatchlist.name}.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to add symbol to watchlist."
      });
    }
  }

  return {
    defaultWatchlistName: defaultWatchlist?.name ?? null,
    feedback,
    clearFeedback: () => setFeedback(null),
    saveOpportunityAction: save,
    dismissOpportunityAction: dismiss,
    addToDefaultWatchlist: addToDefaultWatchlist
  };
}
