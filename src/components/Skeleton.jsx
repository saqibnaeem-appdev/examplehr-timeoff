"use client";

import clsx from "clsx";

export function Skeleton({ className, ...rest }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        "animate-pulse rounded-md bg-accent/70",
        className,
      )}
      {...rest}
    />
  );
}

export function BalanceCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-2.5 w-16" />
        </div>
        <Skeleton className="h-4 w-14 rounded-full" />
      </div>
      <Skeleton className="h-7 w-20" />
    </div>
  );
}

export function BalanceListSkeleton({ count = 3 }) {
  return (
    <div
      data-testid="balance-list-skeleton"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, i) => (
        <BalanceCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 3 }) {
  return (
    <div
      data-testid="manager-table-skeleton"
      className="overflow-hidden rounded-lg border border-border bg-card p-2 shadow-sm"
    >
      <div className="flex flex-col divide-y divide-border">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-3 px-3 py-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-7 w-16 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ApprovalPanelSkeleton() {
  return (
    <aside className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card p-6 text-center text-sm text-muted">
      <p>Select a request to review.</p>
    </aside>
  );
}
