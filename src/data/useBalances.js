"use client";

import { useQuery } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";
import { BACKGROUND_REFRESH_INTERVAL_MS } from "@/src/lib/constants";

/**
 * Initial hydration + 30s background reconciliation against HCM.
 *
 * The query is configured with:
 *   - structuralSharing: TanStack default, so unchanged rows keep referential
 *     equality (cheap memoised renders).
 *   - refetchInterval: 30s background poll. Optimistic state lives elsewhere,
 *     so a background refresh never wipes in-flight pending requests — the
 *     selector layer merges the two views.
 *   - refetchOnWindowFocus + refetchOnReconnect: covers tab-revisit and
 *     network-flap reconciliation for free.
 */
export function useBalances(options = {}) {
  return useQuery({
    queryKey: queryKeys.balances(),
    queryFn: ({ signal }) =>
      hcmClient.fetchBalances({ signal, scenario: options.scenario }),
    refetchInterval: options.refetchInterval ?? BACKGROUND_REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0,
    ...options.queryOptions,
  });
}
