import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useBalanceFreshness } from "@/src/data/useBalanceFreshness";
import { BALANCE_FRESHNESS } from "@/src/lib/constants";

describe("useBalanceFreshness", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("prefers PENDING_CONFIRMATION when hasOptimistic", () => {
    const { result } = renderHook(() =>
      useBalanceFreshness({
        fetchedAt: new Date().toISOString(),
        isFetching: false,
        hasOptimistic: true,
      }),
    );
    expect(result.current).toBe(BALANCE_FRESHNESS.PENDING_CONFIRMATION);
  });

  it("returns REFRESHING when isFetching", () => {
    const { result } = renderHook(() =>
      useBalanceFreshness({
        fetchedAt: new Date().toISOString(),
        isFetching: true,
        hasOptimistic: false,
      }),
    );
    expect(result.current).toBe(BALANCE_FRESHNESS.REFRESHING);
  });

  it("returns STALE when fetchedAt is older than threshold", () => {
    const stale = new Date(Date.now() - 5 * 60_000).toISOString();
    const { result } = renderHook(() =>
      useBalanceFreshness({
        fetchedAt: stale,
        isFetching: false,
        hasOptimistic: false,
      }),
    );
    expect(result.current).toBe(BALANCE_FRESHNESS.STALE);
  });

  it("returns FRESH when fetchedAt is recent", () => {
    const { result } = renderHook(() =>
      useBalanceFreshness({
        fetchedAt: new Date().toISOString(),
        isFetching: false,
        hasOptimistic: false,
      }),
    );
    expect(result.current).toBe(BALANCE_FRESHNESS.FRESH);
  });

  it("transitions to STALE as time passes", async () => {
    // Start 59s old — still fresh.
    const baseline = Date.now();
    const fetched = new Date(baseline - 59_000).toISOString();
    const { result, rerender } = renderHook(
      (props) => useBalanceFreshness(props),
      {
        initialProps: {
          fetchedAt: fetched,
          isFetching: false,
          hasOptimistic: false,
        },
      },
    );
    expect(result.current).toBe(BALANCE_FRESHNESS.FRESH);

    // Re-render with a fetchedAt 70s in the past — clearly stale.
    rerender({
      fetchedAt: new Date(baseline - 70_000).toISOString(),
      isFetching: false,
      hasOptimistic: false,
    });
    expect(result.current).toBe(BALANCE_FRESHNESS.STALE);
  });
});
