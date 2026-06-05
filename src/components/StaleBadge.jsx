"use client";

import clsx from "clsx";
import { BALANCE_FRESHNESS } from "@/src/lib/constants";

const LABELS = {
  [BALANCE_FRESHNESS.FRESH]: { label: "Fresh", tone: "success" },
  [BALANCE_FRESHNESS.REFRESHING]: { label: "Refreshing…", tone: "info" },
  [BALANCE_FRESHNESS.STALE]: { label: "Stale", tone: "warning" },
  [BALANCE_FRESHNESS.PENDING_CONFIRMATION]: {
    label: "Pending confirmation",
    tone: "pending",
  },
};

const TONES = {
  success: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  info: "bg-blue-100 text-blue-700 ring-blue-200",
  warning: "bg-amber-100 text-amber-800 ring-amber-200",
  pending: "bg-purple-100 text-purple-700 ring-purple-200",
  neutral: "bg-zinc-100 text-zinc-700 ring-zinc-200",
};

export function StaleBadge({ freshness, className }) {
  const meta = LABELS[freshness] ?? { label: freshness, tone: "neutral" };
  return (
    <span
      data-testid="stale-badge"
      data-freshness={freshness}
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        TONES[meta.tone],
        className,
      )}
    >
      <span
        className={clsx(
          "h-1.5 w-1.5 rounded-full",
          meta.tone === "success" && "bg-emerald-500",
          meta.tone === "info" && "bg-blue-500 animate-pulse",
          meta.tone === "warning" && "bg-amber-500",
          meta.tone === "pending" && "bg-purple-500 animate-pulse",
        )}
      />
      {meta.label}
    </span>
  );
}
