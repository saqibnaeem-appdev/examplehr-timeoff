"use client";

import { useQueryClient } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";

/**
 * Provides an imperative authoritative-read helper.
 *
 * This is NOT a `useQuery` — we want to call it *exactly* when needed
 * (after writes, before approvals) without managing a long-lived
 * subscription. The result is written into the cache so that any
 * already-subscribed `useBalances`/`useBalance` consumers reflect it.
 */
export function useAuthoritativeBalanceFetcher() {
  const qc = useQueryClient();

  return async function fetchAuthoritative({ employeeId, locationId, scenario } = {}) {
    const data = await hcmClient.fetchBalance({
      employeeId,
      locationId,
      scenario,
    });

    // Merge the fresh authoritative value into the balances cache.
    qc.setQueryData(queryKeys.balances(), (prev) => {
      if (!prev) return prev;
      const idx = prev.balances.findIndex(
        (b) => b.employeeId === employeeId && b.locationId === locationId,
      );
      const updated = { employeeId, locationId, balance: data.balance };
      const balances =
        idx >= 0
          ? prev.balances.map((b, i) => (i === idx ? updated : b))
          : [...prev.balances, updated];
      return { ...prev, balances, fetchedAt: data.fetchedAt };
    });

    qc.setQueryData(queryKeys.balance(employeeId, locationId), data);
    return data;
  };
}
