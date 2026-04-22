import { fetchSavedOpportunities } from "@/api/opportunity-actions";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useSavedOpportunities() {
  return usePollingResource(fetchSavedOpportunities);
}
