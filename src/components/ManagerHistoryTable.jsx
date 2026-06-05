"use client";

import clsx from "clsx";
import { formatDays, formatRelativeTime } from "@/src/lib/format";

const STATUS_STYLES = {
  approved: "bg-emerald-100 text-emerald-800",
  denied: "bg-red-100 text-red-800",
  pending: "bg-blue-100 text-blue-800",
};

/**
 * Decision history table — every request, regardless of status, with a
 * Revise affordance on decided rows.
 */
export function ManagerHistoryTable({
  requests = [],
  employees = [],
  locations = [],
  onRevise,
}) {
  function nameOf(list, id) {
    return list.find((x) => x.id === id)?.name ?? id;
  }

  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted">
        No requests in this view.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <table
        data-testid="manager-history-table"
        className="min-w-full divide-y divide-border text-sm"
      >
        <thead className="bg-accent/40 text-left text-[11px] uppercase tracking-wider text-muted">
          <tr>
            <th className="px-4 py-2.5 font-medium">Employee</th>
            <th className="px-4 py-2.5 font-medium">Location</th>
            <th className="px-4 py-2.5 font-medium">Days</th>
            <th className="px-4 py-2.5 font-medium">Status</th>
            <th className="px-4 py-2.5 font-medium">Decided</th>
            <th className="px-4 py-2.5 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {requests.map((r) => (
            <tr
              key={r.id}
              data-testid={`manager-history-row-${r.id}`}
              data-status={r.status}
              className="hover:bg-accent/30"
            >
              <td className="px-4 py-3">
                <p className="font-medium text-foreground">
                  {nameOf(employees, r.employeeId)}
                </p>
                {r.reason ? (
                  <p className="text-[11px] text-muted">"{r.reason}"</p>
                ) : null}
                {r.status === "denied" && r.denyReason ? (
                  <p className="mt-1 text-[11px] text-red-800">
                    Manager note: {r.denyReason}
                  </p>
                ) : null}
              </td>
              <td className="px-4 py-3 text-muted">
                {nameOf(locations, r.locationId)}
              </td>
              <td className="px-4 py-3 tabular-nums">{formatDays(r.days)}</td>
              <td className="px-4 py-3">
                <span
                  className={clsx(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                    STATUS_STYLES[r.status],
                  )}
                >
                  {r.status}
                  {r.revisedAt ? (
                    <span className="ml-1 opacity-60">· revised</span>
                  ) : null}
                </span>
              </td>
              <td className="px-4 py-3 text-muted">
                {r.decidedAt ? formatRelativeTime(r.decidedAt) : "—"}
              </td>
              <td className="px-4 py-3 text-right">
                {r.status !== "pending" ? (
                  <button
                    type="button"
                    onClick={() => onRevise?.(r)}
                    className="rounded-md border border-border bg-background px-3 py-1 text-xs font-medium hover:bg-accent"
                  >
                    Revise
                  </button>
                ) : (
                  <span className="text-[11px] text-muted">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
