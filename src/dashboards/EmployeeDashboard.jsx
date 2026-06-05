"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BalanceList } from "@/src/components/BalanceList";
import { TimeOffRequestForm } from "@/src/components/TimeOffRequestForm";
import { PendingRequestCard } from "@/src/components/PendingRequestCard";
import { RequestHistoryRow } from "@/src/components/RequestHistoryRow";
import { Select } from "@/src/components/Select";
import { Skeleton } from "@/src/components/Skeleton";
import { useBalances } from "@/src/data/useBalances";
import { useSubmitRequest } from "@/src/data/useSubmitRequest";
import { useAnniversaryBonus } from "@/src/data/useAnniversaryBonus";
import { useEmployeeRequests } from "@/src/data/useEmployeeRequests";
import {
  selectAllEntries,
  selectEntriesMap,
  usePendingRequestsStore,
} from "@/src/state/usePendingRequestsStore";
import { useBalanceFreshness } from "@/src/data/useBalanceFreshness";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";
import { toast } from "@/src/state/useToastStore";

export function EmployeeDashboard() {
  const balancesQuery = useBalances();
  const submit = useSubmitRequest();
  const bonus = useAnniversaryBonus();
  const entriesMap = usePendingRequestsStore(selectEntriesMap);
  const dismiss = usePendingRequestsStore((s) => s.dismiss);
  const updateEntry = usePendingRequestsStore((s) => s.update);
  const pendingEntries = useMemo(() => selectAllEntries(entriesMap), [entriesMap]);

  const employees = useMemo(
    () => balancesQuery.data?.employees ?? [],
    [balancesQuery.data],
  );
  const locations = useMemo(
    () => balancesQuery.data?.locations ?? [],
    [balancesQuery.data],
  );

  const [activeEmployeeId, setActiveEmployeeId] = useState(null);
  const employeeId = activeEmployeeId ?? employees[0]?.id ?? null;

  // Poll the employee's submitted requests so we can surface manager
  // decisions (approve/deny) back to the employee in near-real-time AND
  // keep a server-authoritative history that doesn't disappear on dismiss.
  const employeeRequests = useEmployeeRequests(employeeId);
  const lastSeenStatuses = useRef(new Map());

  useEffect(() => {
    const list = employeeRequests.data?.requests ?? [];
    list.forEach((req) => {
      const prev = lastSeenStatuses.current.get(req.id);
      lastSeenStatuses.current.set(req.id, req.status);
      if (prev && prev !== req.status && req.status !== "pending") {
        // Find the local pending entry whose serverRequest matches.
        const match = Object.values(entriesMap).find(
          (e) => e.serverRequest?.id === req.id,
        );
        if (match) {
          if (req.status === "approved") {
            updateEntry(match.clientId, {
              status: OPTIMISTIC_STATE.APPROVED_BY_MANAGER,
              decidedAt: req.decidedAt,
            });
          } else if (req.status === "denied") {
            updateEntry(match.clientId, {
              status: OPTIMISTIC_STATE.DENIED_BY_MANAGER,
              denyReason: req.denyReason,
              decidedAt: req.decidedAt,
            });
          }
        }
        // Toast either way so the employee notices even if the local
        // optimistic entry was already dismissed.
        if (req.status === "approved") {
          toast.success(
            "Your request was approved",
            `${req.days} day${req.days === 1 ? "" : "s"} approved by your manager.`,
          );
        } else if (req.status === "denied") {
          toast.warning(
            "Your request was denied",
            req.denyReason
              ? `Reason: ${req.denyReason}.`
              : "Your manager denied the request.",
          );
        }
      }
    });
  }, [employeeRequests.data, entriesMap, updateEntry]);

  const balancesForEmployee = useMemo(() => {
    if (!employeeId) return [];
    const authBalances = (balancesQuery.data?.balances ?? []).filter(
      (b) => b.employeeId === employeeId,
    );
    const inFlight = pendingEntries.filter(
      (e) =>
        e.employeeId === employeeId &&
        e.status === OPTIMISTIC_STATE.PENDING,
    );
    return locations.map((loc) => {
      const row = authBalances.find((b) => b.locationId === loc.id);
      const pending = inFlight
        .filter((e) => e.locationId === loc.id)
        .reduce((acc, e) => acc + e.days, 0);
      return {
        locationId: loc.id,
        locationName: loc.name,
        balance: row?.balance ?? 0,
        pendingDays: pending,
        isOptimistic: pending > 0,
      };
    });
  }, [balancesQuery.data, pendingEntries, locations, employeeId]);

  const hasOptimistic = balancesForEmployee.some((b) => b.isOptimistic);
  const freshness = useBalanceFreshness({
    fetchedAt: balancesQuery.data?.fetchedAt,
    isFetching: balancesQuery.isFetching,
    hasOptimistic,
  });

  const status = balancesQuery.isLoading
    ? "loading"
    : balancesQuery.isError
      ? "error"
      : (balancesQuery.data?.balances ?? []).length === 0
        ? "empty"
        : "loaded";

  // In-flight optimistic entries that have NOT yet been confirmed by HCM.
  // These do not exist in the server-authoritative requests list yet.
  const optimisticInFlight = pendingEntries.filter(
    (e) =>
      e.employeeId === employeeId &&
      (e.status === OPTIMISTIC_STATE.PENDING ||
        e.status === OPTIMISTIC_STATE.REJECTED ||
        e.status === OPTIMISTIC_STATE.SILENT_FAILURE ||
        e.status === OPTIMISTIC_STATE.NETWORK_ERROR ||
        e.status === OPTIMISTIC_STATE.ROLLED_BACK ||
        e.status === OPTIMISTIC_STATE.CONFLICT),
  );

  // History is sourced from HCM (authoritative). Anything HCM has acknowledged
  // — pending, approved, denied — appears here so the employee always sees
  // the manager's decision, even after page refresh.
  const history = useMemo(() => {
    const list = (employeeRequests.data?.requests ?? []).slice();
    list.sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));
    return list;
  }, [employeeRequests.data]);

  const dataReady = employees.length > 0 && locations.length > 0;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            Employee dashboard
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            My time-off balances
          </h1>
          <p className="mt-1 max-w-xl text-xs text-muted">
            Balances are owned by HCM. ExampleHR caches them and reconciles
            every 30 seconds — your in-flight requests stay visible while we
            confirm.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dataReady ? (
            <label className="flex items-center gap-2 text-xs text-muted">
              <span>Viewing as</span>
              <Select
                value={employeeId ?? ""}
                onChange={(e) => setActiveEmployeeId(e.target.value)}
                className="w-44"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </Select>
            </label>
          ) : (
            <Skeleton className="h-9 w-52" />
          )}
          <button
            type="button"
            onClick={() => bonus.mutate({})}
            className="group inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
            disabled={bonus.isPending}
            title="Demo: pretend HCM (the external system) just credited an employee +5 days for a work anniversary, with no action from anyone in ExampleHR. The UI should reconcile on its own."
          >
            <span aria-hidden="true">✦</span>
            {bonus.isPending ? "Crediting…" : "Simulate HCM credit (+5 days)"}
            <span
              aria-hidden="true"
              className="grid h-4 w-4 place-items-center rounded-full bg-accent text-[10px] text-muted group-hover:bg-background"
              title="HCM (the external HR system) can change balances by itself — anniversary bonuses, admin top-ups, accruals. This button fakes one so you can watch the UI catch up."
            >
              ?
            </span>
          </button>
        </div>
      </header>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted">
            Balances by location
          </h2>
          {status === "loaded" ? (
            <span className="text-[11px] text-muted">
              {balancesForEmployee.length}{" "}
              {balancesForEmployee.length === 1 ? "location" : "locations"}
            </span>
          ) : null}
        </div>
        <BalanceList
          status={status}
          balances={balancesForEmployee}
          fetchedAt={balancesQuery.data?.fetchedAt}
          freshness={freshness}
          onRetry={() => balancesQuery.refetch()}
          errorMessage={balancesQuery.error?.message}
        />
      </section>

      {dataReady ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted">
              Submit a request
            </h2>
            <span className="text-[11px] text-muted">
              Optimistic UI · confirmed by HCM after submission
            </span>
          </div>
          <TimeOffRequestForm
            key={`${employeeId ?? ""}-${locations.length}`}
            employees={employees}
            locations={locations}
            defaultEmployeeId={employeeId ?? undefined}
            isSubmitting={submit.isPending}
            onSubmit={(vars) => submit.mutate(vars)}
          />
        </section>
      ) : null}

      {optimisticInFlight.length > 0 ? (
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted">In-flight</h2>
            <span className="text-[11px] text-muted">
              {optimisticInFlight.length} awaiting HCM confirmation
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {optimisticInFlight.map((entry) => (
              <PendingRequestCard
                key={entry.clientId}
                entry={entry}
                locationName={
                  locations.find((l) => l.id === entry.locationId)?.name
                }
                onDismiss={dismiss}
              />
            ))}
          </div>
        </section>
      ) : null}

      {dataReady && history.length > 0 ? (
        <section
          data-testid="request-history"
          className="flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted">
              Request history
            </h2>
            <span className="text-[11px] text-muted">
              {history.length}{" "}
              {history.length === 1 ? "request" : "requests"} · sourced from HCM
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {history.map((req) => (
              <RequestHistoryRow
                key={req.id}
                request={req}
                locationName={
                  locations.find((l) => l.id === req.locationId)?.name
                }
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
