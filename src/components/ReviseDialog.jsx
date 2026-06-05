"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { formatDays } from "@/src/lib/format";

/**
 * Lets a manager revise a previous decision: flip approved <-> denied
 * and/or edit the deny reason. The textarea is only relevant when the
 * resulting decision is "denied".
 */
export function ReviseDialog({
  open,
  request,
  employeeName,
  locationName,
  currentBalance,
  isSubmitting,
  onCancel,
  onConfirm,
}) {
  // Default action is the *opposite* of the current decision — the most
  // common revise intent. The parent should remount this dialog via `key`
  // so this initializer fires fresh per open.
  const initialAction = request?.status === "approved" ? "deny" : "approve";
  const [action, setAction] = useState(initialAction);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    requestAnimationFrame(() => textareaRef.current?.focus());
    function onKey(e) {
      if (e.key === "Escape" && !isSubmitting) onCancel?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel, isSubmitting]);

  if (!open || !request) return null;

  function submit(event) {
    event.preventDefault();
    const reason = textareaRef.current?.value ?? "";
    onConfirm?.({ action, reason });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Revise decision"
      data-testid="revise-dialog"
      className="fixed inset-0 z-40 grid place-items-center bg-black/40 backdrop-blur-sm p-4"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Revise decision
            </h2>
            <p className="mt-1 text-xs text-muted">
              {employeeName ? `${employeeName} · ` : ""}
              {locationName ? `${locationName} · ` : ""}
              {formatDays(request.days)}
            </p>
          </div>
          <span
            className={clsx(
              "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              request.status === "approved"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-red-100 text-red-800",
            )}
          >
            Currently {request.status}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-md bg-accent/30 p-1">
          <ActionTab
            id="approve"
            active={action === "approve"}
            onClick={() => setAction("approve")}
          >
            Approve
          </ActionTab>
          <ActionTab
            id="deny"
            active={action === "deny"}
            onClick={() => setAction("deny")}
          >
            Deny
          </ActionTab>
        </div>

        {action === "deny" ? (
          <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-muted">
            Reason (shown to the employee)
            <textarea
              ref={textareaRef}
              rows={3}
              defaultValue={request.denyReason ?? ""}
              placeholder="e.g. Overlaps with release week"
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-foreground/10"
            />
          </label>
        ) : (
          <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <p className="font-medium">Re-approving</p>
            <p className="mt-1 opacity-80">
              {request.status === "denied"
                ? `HCM will re-deduct ${formatDays(request.days)} from the live balance (${currentBalance ?? "?"}).`
                : "No balance change is needed."}
            </p>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={clsx(
              "rounded-md px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition disabled:opacity-60",
              action === "approve"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-red-600 hover:bg-red-700",
            )}
          >
            {isSubmitting
              ? "Saving…"
              : action === "approve"
                ? "Save as approved"
                : "Save as denied"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ActionTab({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "rounded-md px-3 py-1.5 text-xs font-medium transition",
        active
          ? "bg-card text-foreground shadow-sm ring-1 ring-border"
          : "text-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
