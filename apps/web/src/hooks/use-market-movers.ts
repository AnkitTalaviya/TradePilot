import { runtimeConfig } from "@/app/runtime-config";
import { fetchMarketMovers } from "@/api/market";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useMarketMovers() {
  return usePollingResource(fetchMarketMovers, {
    pollingMs: runtimeConfig.defaultRefreshMs
  });
}
