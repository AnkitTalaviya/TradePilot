import { useEffect, useRef, useState } from "react";

interface UsePollingResourceOptions {
  pollingMs?: number;
  enabled?: boolean;
  deps?: unknown[];
}

export interface PollingResourceState<T> {
  data: T | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function usePollingResource<T>(
  fetcher: () => Promise<T>,
  options?: UsePollingResourceOptions
): PollingResourceState<T> {
  const { enabled = true, pollingMs, deps = [] } = options ?? {};
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(enabled);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  async function load(background = false) {
    if (!enabled) {
      return;
    }

    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const result = await fetcherRef.current();

      if (!mountedRef.current) {
        return;
      }

      setData(result);
      setError(null);
    } catch (fetchError) {
      if (!mountedRef.current) {
        return;
      }

      const message =
        fetchError instanceof Error ? fetchError.message : "Unexpected request error.";
      setError(message);
    } finally {
      if (!mountedRef.current) {
        return;
      }

      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    mountedRef.current = true;
    void load();

    if (!enabled || !pollingMs) {
      return () => {
        mountedRef.current = false;
      };
    }

    const intervalId = window.setInterval(() => {
      void load(true);
    }, pollingMs);

    return () => {
      mountedRef.current = false;
      window.clearInterval(intervalId);
    };
  }, [enabled, pollingMs, ...deps]);

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh: async () => {
      await load(true);
    }
  };
}
