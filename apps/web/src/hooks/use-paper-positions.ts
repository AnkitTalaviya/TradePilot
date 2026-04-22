import { runtimeConfig } from "@/app/runtime-config";
import { fetchPaperPositions } from "@/api/paper";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function usePaperPositions() {
  return usePollingResource(fetchPaperPositions, {
    pollingMs: runtimeConfig.defaultRefreshMs
  });
}
