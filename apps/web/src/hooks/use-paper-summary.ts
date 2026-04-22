import { runtimeConfig } from "@/app/runtime-config";
import { fetchPaperSummary } from "@/api/paper";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function usePaperSummary() {
  return usePollingResource(fetchPaperSummary, {
    pollingMs: runtimeConfig.defaultRefreshMs
  });
}
