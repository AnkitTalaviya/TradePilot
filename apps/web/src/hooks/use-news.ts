import { runtimeConfig } from "@/app/runtime-config";
import { fetchLatestNews } from "@/api/news";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useNews() {
  return usePollingResource(fetchLatestNews, {
    pollingMs: runtimeConfig.defaultRefreshMs
  });
}
