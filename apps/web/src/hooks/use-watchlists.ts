import { fetchWatchlists } from "@/api/watchlists";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useWatchlists() {
  return usePollingResource(fetchWatchlists);
}
