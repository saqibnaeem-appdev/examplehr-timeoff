"use client";

import { OPTIMISTIC_STATE } from "@/src/lib/constants";
import { ConflictBanner } from "@/src/components/ConflictBanner";

/**
 * Maps a Zustand pending entry to a human-friendly banner. Each entry
 * lives until the user dismisses it; this is the single place that
 * decides what copy to surface per outcome.
 */
export function RequestStatusBanner({ entry, onDismiss, onAcknowledge }) {
  if (!entry) return null;
  const { status, days } = entry;

  if (status === OPTIMISTIC_STATE.PENDING) {
    return (
      <ConflictBanner
        tone="external"
        title="Request submitted — awaiting HCM confirmation"
        description={`We have provisionally held ${days} day(s). The UI will confirm once HCM reports back.`}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.CONFIRMED) {
    return (
      <ConflictBanner
        tone="external"
        title="Request confirmed by HCM"
        description={`HCM applied your ${days}-day hold. It is now waiting for a manager.`}
        primaryAction={{ label: "Dismiss", onClick: () => onDismiss?.(entry.clientId) }}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.APPROVED_BY_MANAGER) {
    return (
      <ConflictBanner
        tone="external"
        title="Approved by your manager"
        description={`Your ${days}-day request is approved.`}
        primaryAction={{ label: "Dismiss", onClick: () => onDismiss?.(entry.clientId) }}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.DENIED_BY_MANAGER) {
    return (
      <ConflictBanner
        tone="rejected"
        title="Denied by your manager"
        description={
          entry.denyReason
            ? `Reason: ${entry.denyReason}. The held ${days} day${days === 1 ? "" : "s"} have been refunded.`
            : `The held ${days} day${days === 1 ? "" : "s"} have been refunded.`
        }
        primaryAction={{ label: "Got it", onClick: () => onDismiss?.(entry.clientId) }}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.REJECTED) {
    return (
      <ConflictBanner
        tone="rejected"
        title="HCM rejected the request"
        description={entry.rollbackReason ?? "The request was not accepted."}
        primaryAction={{ label: "Got it", onClick: () => onDismiss?.(entry.clientId) }}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.SILENT_FAILURE) {
    return (
      <ConflictBanner
        tone="silent"
        title="Request could not be confirmed by HCM"
        description={
          entry.rollbackReason ??
          "HCM said success but the balance change was never applied. We rolled back."
        }
        primaryAction={{ label: "Got it", onClick: () => onDismiss?.(entry.clientId) }}
        secondaryAction={onAcknowledge ? { label: "Retry", onClick: onAcknowledge } : undefined}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.CONFLICT) {
    return (
      <ConflictBanner
        tone="conflict"
        title="Balance conflict detected"
        description={entry.rollbackReason ?? "HCM reported a different balance than expected."}
        primaryAction={{ label: "Acknowledge", onClick: () => onDismiss?.(entry.clientId) }}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.NETWORK_ERROR) {
    return (
      <ConflictBanner
        tone="rejected"
        title="Network failure"
        description={entry.rollbackReason ?? "Could not reach HCM."}
        primaryAction={{ label: "Dismiss", onClick: () => onDismiss?.(entry.clientId) }}
      />
    );
  }
  if (status === OPTIMISTIC_STATE.ROLLED_BACK) {
    return (
      <ConflictBanner
        tone="rejected"
        title="Request rolled back"
        description={entry.rollbackReason ?? "We had to roll back the optimistic state."}
        primaryAction={{ label: "Got it", onClick: () => onDismiss?.(entry.clientId) }}
      />
    );
  }
  return null;
}
