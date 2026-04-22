import { fetchWatchlist } from "@/api/watchlists";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useWatchlistDetail(watchlistId: string | null) {
  return usePollingResource(() => fetchWatchlist(watchlistId as string), {
    enabled: Boolean(watchlistId),
    deps: [watchlistId]
  });
}
