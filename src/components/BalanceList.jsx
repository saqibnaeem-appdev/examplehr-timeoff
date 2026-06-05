"use client";

import { BalanceCard } from "@/src/components/BalanceCard";
import { BalanceListSkeleton } from "@/src/components/Skeleton";
import { EmptyState } from "@/src/components/EmptyState";
import { ErrorState } from "@/src/components/ErrorState";

/**
 * Renders a grid of BalanceCards for a single employee.
 *
 * `balances`: array of { locationId, locationName, balance, pendingDays, isOptimistic, freshness }
 */
export function BalanceList({
  status, // 'loading' | 'empty' | 'loaded' | 'error'
  balances = [],
  fetchedAt,
  freshness,
  onRetry,
  errorMessage,
}) {
  if (status === "loading") {
    return <BalanceListSkeleton count={3} />;
  }
  if (status === "error") {
    return (
      <ErrorState
        title="Could not read balances"
        description={errorMessage}
        onRetry={onRetry}
      />
    );
  }
  if (status === "empty" || balances.length === 0) {
    return (
      <EmptyState
        title="No balances yet"
        description="HCM has not returned any balances for this employee."
      />
    );
  }
  return (
    <div
      data-testid="balance-list"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {balances.map((b) => (
        <BalanceCard
          key={b.locationId}
          locationName={b.locationName}
          balance={b.balance}
          pendingDays={b.pendingDays ?? 0}
          isOptimistic={!!b.isOptimistic}
          freshness={b.freshness ?? freshness}
          fetchedAt={fetchedAt}
        />
      ))}
    </div>
  );
}
