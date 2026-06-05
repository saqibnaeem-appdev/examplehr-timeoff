"use client";

import clsx from "clsx";
import { formatDays, formatRelativeTime } from "@/src/lib/format";

const STATUS_META = {
  pending: { label: "Awaiting manager", tone: "blue" },
  approved: { label: "Approved", tone: "emerald" },
  denied: { label: "Denied", tone: "red" },
};

const TONE = {
  blue: "border-blue-200 bg-blue-50 text-blue-800",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
  red: "border-red-200 bg-red-50 text-red-800",
  purple: "border-purple-200 bg-purple-50 text-purple-800",
  rose: "border-rose-200 bg-rose-50 text-rose-800",
  amber: "border-amber-200 bg-amber-50 text-amber-900",
};

/**
 * Single row of an employee's request history. The history is sourced
 * authoritatively from HCM; the optimistic Zustand layer only drives
 * in-flight pre-confirmation entries (which render separately).
 */
export function RequestHistoryRow({ request, locationName }) {
  const meta = STATUS_META[request.status] ?? STATUS_META.pending;
  return (
    <article
      data-testid="history-row"
      data-status={request.status}
      className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <p className="text-sm font-semibold text-foreground">
            {formatDays(request.days)}
          </p>
          <p className="text-xs text-muted">·</p>
          <p className="text-xs text-muted">{locationName ?? request.locationId}</p>
        </div>
        <p className="text-[11px] text-muted">
          Submitted {formatRelativeTime(request.submittedAt)}
          {request.decidedAt ? (
            <>
              {" · "}Decided {formatRelativeTime(request.decidedAt)}
            </>
          ) : null}
        </p>
        {request.reason ? (
          <p className="rounded-md bg-accent/40 px-2 py-1 text-[11px] text-foreground/80">
            <span className="text-muted">Reason: </span>
            {request.reason}
          </p>
        ) : null}
        {request.status === "denied" && request.denyReason ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-2 py-1 text-[11px] text-red-900">
            <span className="font-medium">Manager note: </span>
            {request.denyReason}
          </p>
        ) : null}
      </div>
      <span
        className={clsx(
          "inline-flex h-fit shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
          TONE[meta.tone],
        )}
      >
        <span
          className={clsx(
            "h-1.5 w-1.5 rounded-full",
            meta.tone === "blue" && "bg-blue-500 animate-pulse",
            meta.tone === "emerald" && "bg-emerald-500",
            meta.tone === "red" && "bg-red-500",
          )}
        />
        {meta.label}
      </span>
    </article>
  );
}
