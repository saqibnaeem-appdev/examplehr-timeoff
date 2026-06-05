"use client";

import clsx from "clsx";
import { StaleBadge } from "@/src/components/StaleBadge";
import { OptimisticIndicator } from "@/src/components/OptimisticIndicator";
import { formatDays, formatRelativeTime } from "@/src/lib/format";

/**
 * Displays a balance for a single (employee, location) pair.
 *
 * When `isOptimistic` is true the card crosses out the original balance
 * and shows the optimistic (post-deduction) value with a pulse animation.
 */
export function BalanceCard({
  locationName,
  balance,
  freshness,
  fetchedAt,
  pendingDays = 0,
  isOptimistic = false,
  isError = false,
  className,
}) {
  const optimisticBalance = isOptimistic ? balance - pendingDays : balance;

  return (
    <article
      data-testid="balance-card"
      data-location={locationName}
      className={clsx(
        "group flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm transition",
        isOptimistic && "border-purple-300/70 ring-1 ring-purple-300/50",
        isError && "border-red-300",
        !isOptimistic && !isError && "border-border hover:border-foreground/20",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {locationName}
          </h3>
          <p className="mt-0.5 text-[11px] text-muted">
            Last updated {formatRelativeTime(fetchedAt)}
          </p>
        </div>
        <StaleBadge freshness={freshness} />
      </header>

      <div className="flex items-end gap-3">
        {isOptimistic ? (
          <>
            <span className="text-3xl font-semibold tabular-nums tracking-tight text-purple-600 optimistic-pulse">
              {formatDays(optimisticBalance)}
            </span>
            <span
              className="pb-1 text-xs text-muted line-through"
              aria-label="previous balance"
            >
              {formatDays(balance)}
            </span>
          </>
        ) : (
          <span className="text-3xl font-semibold tabular-nums tracking-tight">
            {formatDays(balance)}
          </span>
        )}
      </div>

      {isOptimistic ? (
        <OptimisticIndicator label={`Hold: ${formatDays(pendingDays)} pending`} />
      ) : null}
    </article>
  );
}
