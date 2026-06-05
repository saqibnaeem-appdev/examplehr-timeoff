"use client";

import { useEffect, useRef } from "react";

/**
 * Tiny accessible deny-dialog. The textarea is uncontrolled so we avoid
 * any setState-in-effect on open; Escape cancels, focus jumps to the
 * textarea on mount, and submit forwards the reason to the parent.
 */
export function DenyDialog({ open, onCancel, onConfirm, request, employeeName }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    requestAnimationFrame(() => textareaRef.current?.focus());
    function onKey(e) {
      if (e.key === "Escape") onCancel?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  function submit(event) {
    event.preventDefault();
    const reason = textareaRef.current?.value ?? "";
    onConfirm?.(reason);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Deny request"
      data-testid="deny-dialog"
      className="fixed inset-0 z-40 grid place-items-center bg-black/40 backdrop-blur-sm p-4"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl"
      >
        <h2 className="text-base font-semibold text-foreground">
          Deny this request?
        </h2>
        <p className="mt-1 text-xs text-muted">
          {employeeName ? `${employeeName} requested ` : ""}
          {request?.days} day{request?.days === 1 ? "" : "s"}. The held days
          will be refunded to HCM.
        </p>
        <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-muted">
          Reason (optional, shown to the employee)
          <textarea
            ref={textareaRef}
            rows={3}
            defaultValue=""
            placeholder="e.g. Overlaps with team release"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-foreground/10"
          />
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700"
          >
            Deny request
          </button>
        </div>
      </form>
    </div>
  );
}
