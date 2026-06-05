"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import { Select } from "@/src/components/Select";

const baseFieldLabel = "flex flex-col gap-1.5 text-xs font-medium text-muted";
const baseInput =
  "rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground transition focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-foreground/10";

export function TimeOffRequestForm({
  employees = [],
  locations = [],
  defaultEmployeeId,
  isSubmitting = false,
  onSubmit,
  className,
}) {
  const formId = useId();
  const [employeeId, setEmployeeId] = useState(
    defaultEmployeeId ?? employees[0]?.id ?? "",
  );
  const [locationId, setLocationId] = useState(locations[0]?.id ?? "");
  const [days, setDays] = useState("1");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const parsedDays = Number(days);
    if (!Number.isFinite(parsedDays) || parsedDays <= 0) {
      setError("Days must be a positive number");
      return;
    }
    if (!employeeId || !locationId) {
      setError("Please pick an employee and a location");
      return;
    }
    onSubmit?.({ employeeId, locationId, days: parsedDays, reason });
    setReason("");
  }

  return (
    <form
      data-testid="time-off-form"
      onSubmit={handleSubmit}
      noValidate
      className={clsx(
        "grid grid-cols-1 gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:grid-cols-2",
        className,
      )}
    >
      <div className="col-span-full flex items-baseline justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          Request time off
        </h3>
        <span className="text-[11px] text-muted">All fields required</span>
      </div>

      <label className={baseFieldLabel} htmlFor={`${formId}-emp`}>
        <span>
          Employee <span className="text-red-500">*</span>
        </span>
        <Select
          id={`${formId}-emp`}
          required
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
        >
          <option value="" disabled>
            Choose an employee
          </option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </Select>
      </label>

      <label className={baseFieldLabel} htmlFor={`${formId}-loc`}>
        <span>
          Location <span className="text-red-500">*</span>
        </span>
        <Select
          id={`${formId}-loc`}
          required
          value={locationId}
          onChange={(e) => setLocationId(e.target.value)}
        >
          <option value="" disabled>
            Choose a location
          </option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </Select>
      </label>

      <label className={baseFieldLabel} htmlFor={`${formId}-days`}>
        <span>
          Days <span className="text-red-500">*</span>
        </span>
        <input
          id={`${formId}-days`}
          type="number"
          min="1"
          step="1"
          required
          inputMode="numeric"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          className={baseInput}
        />
      </label>

      <label
        className={clsx(baseFieldLabel, "sm:col-span-2")}
        htmlFor={`${formId}-reason`}
      >
        <span>Reason (optional)</span>
        <textarea
          id={`${formId}-reason`}
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Tell your manager why you need the time off — e.g. family visit, medical, PTO…"
          className={clsx(baseInput, "min-h-[84px] resize-y leading-relaxed")}
        />
      </label>

      {error ? (
        <p
          className="col-span-full rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <div className="col-span-full flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-[11px] text-muted">
          Submitting reserves the days in HCM. The UI confirms once HCM
          reports back.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className={clsx(
            "inline-flex items-center justify-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-sm font-semibold text-background shadow-sm transition",
            "hover:opacity-90 active:translate-y-px",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          {isSubmitting ? (
            <>
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
              Submitting…
            </>
          ) : (
            <>
              Submit request
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
