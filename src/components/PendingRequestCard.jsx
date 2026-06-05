"use client";

import clsx from "clsx";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";
import { OptimisticIndicator } from "@/src/components/OptimisticIndicator";
import { formatDays, formatRelativeTime } from "@/src/lib/format";

const STATUS_LABELS = {
  [OPTIMISTIC_STATE.PENDING]: { label: "Pending HCM", tone: "purple" },
  [OPTIMISTIC_STATE.CONFIRMED]: { label: "Awaiting manager", tone: "blue" },
  [OPTIMISTIC_STATE.APPROVED_BY_MANAGER]: { label: "Approved", tone: "emerald" },
  [OPTIMISTIC_STATE.DENIED_BY_MANAGER]: { label: "Denied by manager", tone: "red" },
  [OPTIMISTIC_STATE.REJECTED]: { label: "Rejected by HCM", tone: "red" },
  [OPTIMISTIC_STATE.SILENT_FAILURE]: { label: "Silent failure", tone: "rose" },
  [OPTIMISTIC_STATE.CONFLICT]: { label: "Conflict", tone: "amber" },
  [OPTIMISTIC_STATE.NETWORK_ERROR]: { label: "Network error", tone: "red" },
  [OPTIMISTIC_STATE.ROLLED_BACK]: { label: "Rolled back", tone: "red" },
};

const TONE_CLASSES = {
  purple: "border-purple-200 bg-purple-50 text-purple-800",
  blue: "border-blue-200 bg-blue-50 text-blue-800",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
  red: "border-red-200 bg-red-50 text-red-800",
  rose: "border-rose-200 bg-rose-50 text-rose-800",
  amber: "border-amber-200 bg-amber-50 text-amber-900",
};

export function PendingRequestCard({ entry, locationName, onDismiss }) {
  const meta = STATUS_LABELS[entry.status] ?? STATUS_LABELS[OPTIMISTIC_STATE.PENDING];
  return (
    <article
      data-testid="pending-request-card"
      data-status={entry.status}
      className={clsx(
        "flex items-start justify-between gap-3 rounded-md border p-3 text-xs",
        TONE_CLASSES[meta.tone],
      )}
    >
      <div className="flex flex-col gap-1">
        <p className="font-semibold">
          {formatDays(entry.days)} — {locationName ?? entry.locationId}
        </p>
        <p className="text-[11px] opacity-80">
          Submitted {formatRelativeTime(entry.createdAt)}{" "}
          {entry.reason ? `· "${entry.reason}"` : ""}
        </p>
        {entry.rollbackReason ? (
          <p className="text-[11px] opacity-90">{entry.rollbackReason}</p>
        ) : null}
      </div>
      <div className="flex flex-col items-end gap-1">
        <OptimisticIndicator label={meta.label} />
        {onDismiss ? (
          <button
            type="button"
            onClick={() => onDismiss(entry.clientId)}
            className="text-[11px] underline-offset-2 hover:underline"
          >
            Dismiss
          </button>
        ) : null}
      </div>
    </article>
  );
}
