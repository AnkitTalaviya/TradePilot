import { runtimeConfig } from "@/app/runtime-config";
import { fetchScannerCandidates } from "@/api/scanner";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useScanner() {
  return usePollingResource(fetchScannerCandidates, {
    pollingMs: Math.min(runtimeConfig.defaultRefreshMs, 30000)
  });
}
