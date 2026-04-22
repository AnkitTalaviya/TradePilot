import { runtimeConfig } from "@/app/runtime-config";
import { fetchPaperOrders } from "@/api/paper";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function usePaperOrders() {
  return usePollingResource(fetchPaperOrders, {
    pollingMs: runtimeConfig.defaultRefreshMs
  });
}
