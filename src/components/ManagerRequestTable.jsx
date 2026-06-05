"use client";

import clsx from "clsx";
import { formatDays, formatRelativeTime } from "@/src/lib/format";

/**
 * Read-only table of pending requests. Each row exposes its data through
 * `onSelect`, which the manager dashboard uses to drive the side panel.
 */
export function ManagerRequestTable({
  requests = [],
  employees = [],
  locations = [],
  selectedId,
  onSelect,
}) {
  function nameOf(list, id) {
    return list.find((x) => x.id === id)?.name ?? id;
  }

  if (requests.length === 0) {
    return (
      <div
        data-testid="manager-requests-empty"
        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm"
      >
        <span aria-hidden="true" className="text-2xl">✓</span>
        <p className="font-medium text-foreground">All caught up</p>
        <p className="text-xs text-muted">
          There are no pending time-off requests to review right now.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <table
        data-testid="manager-request-table"
        className="min-w-full divide-y divide-border text-sm"
      >
        <thead className="bg-accent/40 text-left text-[11px] uppercase tracking-wider text-muted">
          <tr>
            <th className="px-4 py-2.5 font-medium">Employee</th>
            <th className="px-4 py-2.5 font-medium">Location</th>
            <th className="px-4 py-2.5 font-medium">Days</th>
            <th className="px-4 py-2.5 font-medium">Submitted</th>
            <th className="px-4 py-2.5 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {requests.map((r) => {
            const isSelected = selectedId === r.id;
            return (
              <tr
                key={r.id}
                data-testid={`manager-request-row-${r.id}`}
                data-selected={isSelected ? "true" : "false"}
                className={clsx(
                  "transition",
                  isSelected
                    ? "bg-accent/60"
                    : "hover:bg-accent/30",
                )}
              >
                <td className="px-4 py-3 font-medium text-foreground">
                  {nameOf(employees, r.employeeId)}
                </td>
                <td className="px-4 py-3 text-muted">
                  {nameOf(locations, r.locationId)}
                </td>
                <td className="px-4 py-3 tabular-nums">{formatDays(r.days)}</td>
                <td className="px-4 py-3 text-muted">
                  {formatRelativeTime(r.submittedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSelect?.(r)}
                    className={clsx(
                      "rounded-md border px-3 py-1 text-xs font-medium transition",
                      isSelected
                        ? "border-foreground/30 bg-foreground text-background"
                        : "border-border bg-background hover:bg-accent",
                    )}
                  >
                    {isSelected ? "Reviewing" : "Review"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
