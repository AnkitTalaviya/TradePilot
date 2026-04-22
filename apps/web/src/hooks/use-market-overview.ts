import { runtimeConfig } from "@/app/runtime-config";
import { fetchMarketOverview } from "@/api/market";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useMarketOverview() {
  return usePollingResource(fetchMarketOverview, {
    pollingMs: runtimeConfig.defaultRefreshMs
  });
}
