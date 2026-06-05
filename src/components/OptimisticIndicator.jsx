"use client";

import clsx from "clsx";

export function OptimisticIndicator({ className, label = "Optimistic" }) {
  return (
    <span
      data-testid="optimistic-indicator"
      className={clsx(
        "inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-200",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-purple-500" />
      {label}
    </span>
  );
}
