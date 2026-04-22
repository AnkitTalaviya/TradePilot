import { runtimeConfig } from "@/app/runtime-config";
import { fetchTopOpportunities } from "@/api/opportunities";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useOpportunities() {
  return usePollingResource(fetchTopOpportunities, {
    pollingMs: runtimeConfig.defaultRefreshMs
  });
}
