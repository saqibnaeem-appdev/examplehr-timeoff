"use client";

import { useEffect, useState } from "react";
import { BALANCE_FRESHNESS, STALE_THRESHOLD_MS } from "@/src/lib/constants";

/**
 * Derives a freshness state from the balances query.
 *
 * Returns one of: 'fresh', 'refreshing', 'stale', 'pending_confirmation'.
 * The component then maps that to a badge.
 */
export function useBalanceFreshness({ fetchedAt, isFetching, hasOptimistic }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  if (hasOptimistic) return BALANCE_FRESHNESS.PENDING_CONFIRMATION;
  if (isFetching) return BALANCE_FRESHNESS.REFRESHING;
  if (!fetchedAt) return BALANCE_FRESHNESS.STALE;
  const age = now - new Date(fetchedAt).getTime();
  if (age > STALE_THRESHOLD_MS) return BALANCE_FRESHNESS.STALE;
  return BALANCE_FRESHNESS.FRESH;
}
