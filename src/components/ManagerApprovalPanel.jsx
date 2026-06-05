"use client";

import clsx from "clsx";
import { formatDays, formatRelativeTime } from "@/src/lib/format";
import { LoadingState } from "@/src/components/LoadingState";
import { ConflictBanner } from "@/src/components/ConflictBanner";

/**
 * The right-hand side panel for the Manager dashboard. Always shows the
 * authoritative balance — the parent passes `liveBalance` and `isFetchingLive`
 * so the panel can display "reading authoritative balance…" before approval.
 */
export function ManagerApprovalPanel({
  request,
  employeeName,
  locationName,
  liveBalance,
  liveFetchedAt,
  isFetchingLive,
  approvalState, // { status: 'idle' | 'pending' | 'success' | 'conflict' | 'error', error }
  onApprove,
  onDeny,
  className,
}) {
  if (!request) {
    return (
      <aside
        data-testid="manager-approval-panel"
        className={clsx(
          "flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card p-6 text-center text-sm text-muted",
          className,
        )}
      >
        <p>Select a request to review.</p>
      </aside>
    );
  }

  const banner =
    approvalState?.status === "conflict" ? (
      <ConflictBanner
        tone="conflict"
        title="Balance changed since you started reviewing"
        description={
          approvalState.error?.body?.code === "BALANCE_CONFLICT"
            ? `HCM reports the current balance is ${approvalState.error.body.currentBalance} — please review and try again.`
            : approvalState.error?.message
        }
      />
    ) : approvalState?.status === "error" ? (
      <ConflictBanner
        tone="rejected"
        title="HCM rejected the approval"
        description={approvalState.error?.message ?? "An unknown error occurred."}
      />
    ) : approvalState?.status === "success" ? (
      <ConflictBanner
        tone="external"
        title="Approval succeeded"
        description={`Request for ${formatDays(request.days)} approved.`}
      />
    ) : null;

  return (
    <aside
      data-testid="manager-approval-panel"
      className={clsx(
        "flex h-full flex-col gap-4 rounded-lg border border-border bg-card p-5 shadow-sm",
        className,
      )}
    >
      <header>
        <h3 className="text-sm font-semibold">Review request</h3>
        <p className="mt-0.5 text-xs text-muted">
          Submitted {formatRelativeTime(request.submittedAt)}
        </p>
      </header>

      <dl className="grid grid-cols-2 gap-2 text-xs">
        <dt className="text-muted">Employee</dt>
        <dd className="font-medium">{employeeName}</dd>
        <dt className="text-muted">Location</dt>
        <dd className="font-medium">{locationName}</dd>
        <dt className="text-muted">Days requested</dt>
        <dd className="font-medium">{formatDays(request.days)}</dd>
        <dt className="text-muted">Reason</dt>
        <dd className="font-medium">{request.reason || "—"}</dd>
      </dl>

      <div className="rounded-md border border-border bg-accent/40 p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-muted">Authoritative balance</span>
          {isFetchingLive ? (
            <span className="animate-pulse text-muted">refreshing…</span>
          ) : (
            <span className="text-muted">
              read {formatRelativeTime(liveFetchedAt)}
            </span>
          )}
        </div>
        <p className="mt-1 text-lg font-semibold text-foreground">
          {isFetchingLive && liveBalance == null
            ? "—"
            : formatDays(liveBalance)}
        </p>
        <p className="text-[11px] text-muted">
          HCM is re-read for every approval — we never approve on cached data.
        </p>
      </div>

      {banner}

      {approvalState?.status === "pending" ? (
        <LoadingState label="Confirming with HCM…" />
      ) : null}

      <div className="mt-auto flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onApprove}
          disabled={approvalState?.status === "pending"}
          className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Approve
        </button>
        <button
          type="button"
          onClick={onDeny}
          disabled={approvalState?.status === "pending"}
          className="inline-flex items-center justify-center rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Deny
        </button>
      </div>
    </aside>
  );
}
