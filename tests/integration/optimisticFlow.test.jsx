/**
 * Drives `useSubmitRequest` end-to-end with a scripted fetch mock to verify:
 *   - optimistic state appears immediately
 *   - balance cache is debited optimistically
 *   - on confirmed reconciliation: status = CONFIRMED, cache = authoritative
 *   - on silent failure: status = SILENT_FAILURE, cache is rolled back
 *   - on rejection: status = REJECTED, cache is rolled back
 *   - on network error: status = NETWORK_ERROR, cache is rolled back
 */
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSubmitRequest } from "@/src/data/useSubmitRequest";
import { queryKeys } from "@/src/data/queryKeys";
import {
  usePendingRequestsStore,
  selectAllEntries,
} from "@/src/state/usePendingRequestsStore";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";
import { makeMockFetch } from "../helpers/mockFetch";

function seededClient() {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, refetchInterval: false },
      mutations: { retry: false },
    },
  });
  qc.setQueryData(queryKeys.balances(), {
    fetchedAt: new Date().toISOString(),
    employees: [{ id: "emp-1", name: "Ada" }],
    locations: [{ id: "nyc", name: "New York" }],
    balances: [{ employeeId: "emp-1", locationId: "nyc", balance: 10 }],
  });
  return qc;
}

function wrap(qc) {
  function QueryWrapper({ children }) {
    return (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );
  }
  return QueryWrapper;
}

describe("optimistic submission flow", () => {
  beforeEach(() => {
    usePendingRequestsStore.getState().reset();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("transitions PENDING → CONFIRMED when HCM applies the change", async () => {
    // Use deferred promises so we can observe the PENDING window between
    // onMutate and the reconciliation read.
    const deferred = (() => {
      let resolveFn;
      const promise = new Promise((r) => (resolveFn = r));
      return { promise, resolve: resolveFn };
    })();

    const mockFetch = makeMockFetch({
      "POST /api/hcm/request": async ({ body }) => {
        await deferred.promise;
        return {
          json: {
            id: "req-1",
            employeeId: body.employeeId,
            locationId: body.locationId,
            days: body.days,
            status: "pending",
            submittedAt: new Date().toISOString(),
          },
        };
      },
      "GET /api/hcm/balance": () => ({
        json: {
          employeeId: "emp-1",
          locationId: "nyc",
          balance: 7,
          fetchedAt: new Date().toISOString(),
        },
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const qc = seededClient();
    const { result } = renderHook(() => useSubmitRequest(), { wrapper: wrap(qc) });

    act(() => {
      result.current.mutate({
        employeeId: "emp-1",
        locationId: "nyc",
        days: 3,
        reason: "PTO",
      });
    });

    // mutationFn is blocked by the deferred — observe the PENDING window.
    await waitFor(() => {
      expect(qc.getQueryData(queryKeys.balances()).balances[0].balance).toBe(7);
      expect(
        selectAllEntries(usePendingRequestsStore.getState())[0].status,
      ).toBe(OPTIMISTIC_STATE.PENDING);
    });

    // Let HCM respond.
    deferred.resolve();

    await waitFor(() => {
      const entries = selectAllEntries(usePendingRequestsStore.getState());
      expect(entries[0].status).toBe(OPTIMISTIC_STATE.CONFIRMED);
    });
    expect(qc.getQueryData(queryKeys.balances()).balances[0].balance).toBe(7);
  });

  it("detects silent failure when HCM returns ok but balance unchanged", async () => {
    const mockFetch = makeMockFetch({
      "POST /api/hcm/request": () => ({
        json: {
          id: "req-2",
          status: "pending",
          employeeId: "emp-1",
          locationId: "nyc",
          days: 3,
          submittedAt: new Date().toISOString(),
        },
      }),
      "GET /api/hcm/balance": () => ({
        json: {
          employeeId: "emp-1",
          locationId: "nyc",
          balance: 10, // never debited.
          fetchedAt: new Date().toISOString(),
        },
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const qc = seededClient();
    const { result } = renderHook(() => useSubmitRequest(), { wrapper: wrap(qc) });
    await act(async () => {
      result.current.mutate({
        employeeId: "emp-1",
        locationId: "nyc",
        days: 3,
      });
    });
    await waitFor(() => {
      const entries = selectAllEntries(usePendingRequestsStore.getState());
      expect(entries[0].status).toBe(OPTIMISTIC_STATE.SILENT_FAILURE);
    });
    // Cache rolled back to authoritative (10).
    expect(qc.getQueryData(queryKeys.balances()).balances[0].balance).toBe(10);
  });

  it("rolls back when HCM rejects with INSUFFICIENT_BALANCE", async () => {
    const mockFetch = makeMockFetch({
      "POST /api/hcm/request": () => ({
        status: 409,
        json: { error: "Insufficient balance", code: "INSUFFICIENT_BALANCE" },
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const qc = seededClient();
    const { result } = renderHook(() => useSubmitRequest(), { wrapper: wrap(qc) });
    await act(async () => {
      result.current.mutate({
        employeeId: "emp-1",
        locationId: "nyc",
        days: 50,
      });
    });
    await waitFor(() => {
      const entries = selectAllEntries(usePendingRequestsStore.getState());
      expect(entries[0].status).toBe(OPTIMISTIC_STATE.REJECTED);
    });
    expect(qc.getQueryData(queryKeys.balances()).balances[0].balance).toBe(10);
  });

  it("handles network failure with NETWORK_ERROR + rollback", async () => {
    const mockFetch = vi.fn(async () => {
      throw new TypeError("network down");
    });
    vi.stubGlobal("fetch", mockFetch);

    const qc = seededClient();
    const { result } = renderHook(() => useSubmitRequest(), { wrapper: wrap(qc) });
    await act(async () => {
      result.current.mutate({
        employeeId: "emp-1",
        locationId: "nyc",
        days: 3,
      });
    });
    await waitFor(() => {
      const entries = selectAllEntries(usePendingRequestsStore.getState());
      expect(entries[0].status).toBe(OPTIMISTIC_STATE.NETWORK_ERROR);
    });
    expect(qc.getQueryData(queryKeys.balances()).balances[0].balance).toBe(10);
  });

  it("flags CONFLICT when authoritative balance differs unexpectedly", async () => {
    const mockFetch = makeMockFetch({
      "POST /api/hcm/request": () => ({
        json: {
          id: "req-3",
          status: "pending",
          submittedAt: new Date().toISOString(),
          employeeId: "emp-1",
          locationId: "nyc",
          days: 3,
        },
      }),
      "GET /api/hcm/balance": () => ({
        json: {
          employeeId: "emp-1",
          locationId: "nyc",
          balance: 4, // expected 7; HCM applied something else
          fetchedAt: new Date().toISOString(),
        },
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const qc = seededClient();
    const { result } = renderHook(() => useSubmitRequest(), { wrapper: wrap(qc) });
    await act(async () => {
      result.current.mutate({
        employeeId: "emp-1",
        locationId: "nyc",
        days: 3,
      });
    });
    await waitFor(() => {
      const entries = selectAllEntries(usePendingRequestsStore.getState());
      expect(entries[0].status).toBe(OPTIMISTIC_STATE.CONFLICT);
    });
    expect(qc.getQueryData(queryKeys.balances()).balances[0].balance).toBe(4);
  });
});
