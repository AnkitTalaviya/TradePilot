import { fetchDismissedOpportunities } from "@/api/opportunity-actions";
import { usePollingResource } from "@/hooks/use-polling-resource";

export function useDismissedOpportunities() {
  return usePollingResource(fetchDismissedOpportunities);
}
