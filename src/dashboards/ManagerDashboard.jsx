"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ManagerRequestTable } from "@/src/components/ManagerRequestTable";
import { ManagerHistoryTable } from "@/src/components/ManagerHistoryTable";
import { ManagerApprovalPanel } from "@/src/components/ManagerApprovalPanel";
import { DenyDialog } from "@/src/components/DenyDialog";
import { ReviseDialog } from "@/src/components/ReviseDialog";
import {
  ApprovalPanelSkeleton,
  TableRowsSkeleton,
} from "@/src/components/Skeleton";
import { ErrorState } from "@/src/components/ErrorState";
import { hcmClient } from "@/src/api/hcm-client";
import { useBalances } from "@/src/data/useBalances";
import { useApproveRequest } from "@/src/data/useApproveRequest";
import { useDenyRequest } from "@/src/data/useDenyRequest";
import { useReviseRequest } from "@/src/data/useReviseRequest";
import { queryKeys } from "@/src/data/queryKeys";
import { BACKGROUND_REFRESH_INTERVAL_MS } from "@/src/lib/constants";

const TABS = [
  { id: "pending", label: "Pending" },
  { id: "decided", label: "Decided" },
  { id: "all", label: "All requests" },
];

export function ManagerDashboard() {
  const balancesQuery = useBalances();
  const approve = useApproveRequest();
  const deny = useDenyRequest();
  const revise = useReviseRequest();
  const qc = useQueryClient();

  // Manager view: fetch ALL requests (no status filter) so we can show
  // pending and decided in one polled cache.
  const requestsQuery = useQuery({
    queryKey: queryKeys.requests({}),
    queryFn: ({ signal }) => hcmClient.fetchRequests({ signal }),
    refetchInterval: BACKGROUND_REFRESH_INTERVAL_MS,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0,
  });

  const [tab, setTab] = useState("pending");
  const [selectedId, setSelectedId] = useState(null);
  const [approvalState, setApprovalState] = useState({ status: "idle" });
  const [denyOpen, setDenyOpen] = useState(false);
  const [reviseTarget, setReviseTarget] = useState(null);
  const [reviseKey, setReviseKey] = useState(0);

  const employees = balancesQuery.data?.employees ?? [];
  const locations = balancesQuery.data?.locations ?? [];
  const requests = useMemo(
    () => requestsQuery.data?.requests ?? [],
    [requestsQuery.data],
  );

  const pending = useMemo(
    () => requests.filter((r) => r.status === "pending"),
    [requests],
  );
  const decided = useMemo(
    () =>
      requests
        .filter((r) => r.status !== "pending")
        .sort((a, b) =>
          (b.decidedAt ?? "").localeCompare(a.decidedAt ?? ""),
        ),
    [requests],
  );

  const selected = useMemo(
    () => pending.find((r) => r.id === selectedId) ?? null,
    [pending, selectedId],
  );

  const liveQuery = useQuery({
    queryKey: selected
      ? queryKeys.balance(selected.employeeId, selected.locationId)
      : ["hcm", "balance", "idle"],
    queryFn: ({ signal }) =>
      hcmClient.fetchBalance({
        employeeId: selected.employeeId,
        locationId: selected.locationId,
        signal,
      }),
    enabled: !!selected,
    staleTime: 0,
  });

  // Live balance for the revise target, separate from the pending selection.
  const reviseLiveQuery = useQuery({
    queryKey: reviseTarget
      ? queryKeys.balance(reviseTarget.employeeId, reviseTarget.locationId)
      : ["hcm", "balance", "revise-idle"],
    queryFn: ({ signal }) =>
      hcmClient.fetchBalance({
        employeeId: reviseTarget.employeeId,
        locationId: reviseTarget.locationId,
        signal,
      }),
    enabled: !!reviseTarget,
    staleTime: 0,
  });

  function selectRequest(r) {
    setSelectedId(r.id);
    setApprovalState({ status: "idle" });
  }

  async function handleApprove() {
    if (!selected) return;
    setApprovalState({ status: "pending" });
    try {
      await approve.mutateAsync({
        requestId: selected.id,
        employeeId: selected.employeeId,
        locationId: selected.locationId,
      });
      setApprovalState({ status: "success" });
      setSelectedId(null);
    } catch (err) {
      if (err?.code === "BALANCE_CONFLICT") {
        setApprovalState({ status: "conflict", error: err });
        qc.invalidateQueries({
          queryKey: queryKeys.balance(selected.employeeId, selected.locationId),
        });
      } else {
        setApprovalState({ status: "error", error: err });
      }
    }
  }

  function openDeny() {
    if (!selected) return;
    setDenyOpen(true);
  }

  async function confirmDeny(reason) {
    if (!selected) return;
    setDenyOpen(false);
    setApprovalState({ status: "pending" });
    try {
      await deny.mutateAsync({ requestId: selected.id, reason });
      setApprovalState({ status: "success" });
      setSelectedId(null);
    } catch (err) {
      setApprovalState({ status: "error", error: err });
    }
  }

  function openRevise(request) {
    setReviseTarget(request);
    setReviseKey((k) => k + 1);
  }

  async function confirmRevise({ action, reason }) {
    if (!reviseTarget) return;
    try {
      await revise.mutateAsync({
        requestId: reviseTarget.id,
        employeeId: reviseTarget.employeeId,
        locationId: reviseTarget.locationId,
        action,
        reason,
      });
      setReviseTarget(null);
    } catch {
      // Toast is emitted by the hook; keep dialog open so the manager can
      // adjust (e.g. balance conflict → see fresh value and retry).
    }
  }

  const isLoading = requestsQuery.isLoading || balancesQuery.isLoading;
  const isError = requestsQuery.isError || balancesQuery.isError;

  const list = tab === "pending" ? pending : tab === "decided" ? decided : requests;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            Manager dashboard
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Time-off requests
          </h1>
          <p className="mt-1 max-w-xl text-xs text-muted">
            Every approval re-reads the authoritative balance from HCM.
            Cached values are never used to make decisions. You can revise a
            past decision at any time — the employee will be notified.
          </p>
        </div>
        {!isLoading && !isError ? (
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Pending" value={pending.length} tone="blue" />
            <Stat
              label="Approved"
              value={requests.filter((r) => r.status === "approved").length}
              tone="emerald"
            />
            <Stat
              label="Denied"
              value={requests.filter((r) => r.status === "denied").length}
              tone="red"
            />
          </div>
        ) : null}
      </header>

      <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setSelectedId(null);
            }}
            data-active={tab === t.id ? "true" : "false"}
            className={clsx(
              "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition",
              tab === t.id
                ? "bg-foreground text-background shadow-sm"
                : "text-muted hover:text-foreground",
            )}
          >
            {t.label}
            <span className="ml-1.5 opacity-70">
              {t.id === "pending"
                ? pending.length
                : t.id === "decided"
                  ? decided.length
                  : requests.length}
            </span>
          </button>
        ))}
      </div>

      {isError ? (
        <ErrorState
          title="Could not load manager view"
          description="One of HCM's reads failed. Try again."
          onRetry={() => {
            requestsQuery.refetch();
            balancesQuery.refetch();
          }}
        />
      ) : tab === "pending" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
          {isLoading ? (
            <>
              <TableRowsSkeleton rows={3} />
              <ApprovalPanelSkeleton />
            </>
          ) : (
            <>
              <ManagerRequestTable
                requests={pending}
                employees={employees}
                locations={locations}
                selectedId={selectedId}
                onSelect={selectRequest}
              />
              <ManagerApprovalPanel
                request={selected}
                employeeName={
                  employees.find((e) => e.id === selected?.employeeId)?.name ?? ""
                }
                locationName={
                  locations.find((l) => l.id === selected?.locationId)?.name ?? ""
                }
                liveBalance={liveQuery.data?.balance ?? null}
                liveFetchedAt={liveQuery.data?.fetchedAt}
                isFetchingLive={liveQuery.isFetching}
                approvalState={approvalState}
                onApprove={handleApprove}
                onDeny={openDeny}
              />
            </>
          )}
        </div>
      ) : isLoading ? (
        <TableRowsSkeleton rows={4} />
      ) : (
        <ManagerHistoryTable
          requests={list}
          employees={employees}
          locations={locations}
          onRevise={openRevise}
        />
      )}

      <DenyDialog
        open={denyOpen}
        request={selected}
        employeeName={
          employees.find((e) => e.id === selected?.employeeId)?.name ?? ""
        }
        onCancel={() => setDenyOpen(false)}
        onConfirm={confirmDeny}
      />

      <ReviseDialog
        key={reviseKey}
        open={!!reviseTarget}
        request={reviseTarget}
        employeeName={
          employees.find((e) => e.id === reviseTarget?.employeeId)?.name ?? ""
        }
        locationName={
          locations.find((l) => l.id === reviseTarget?.locationId)?.name ?? ""
        }
        currentBalance={reviseLiveQuery.data?.balance}
        isSubmitting={revise.isPending}
        onCancel={() => setReviseTarget(null)}
        onConfirm={confirmRevise}
      />
    </main>
  );
}

function Stat({ label, value, tone }) {
  const tones = {
    blue: "border-blue-200 bg-blue-50 text-blue-900",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
    red: "border-red-200 bg-red-50 text-red-900",
  };
  return (
    <div
      className={clsx(
        "min-w-[88px] rounded-md border px-3 py-2",
        tones[tone] ?? "border-border bg-card",
      )}
    >
      <p className="text-[10px] font-medium uppercase tracking-wider opacity-70">
        {label}
      </p>
      <p className="text-lg font-semibold leading-none">{value}</p>
    </div>
  );
}
