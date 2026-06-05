/**
 * Verifies that approval *always* performs an authoritative re-read before
 * sending POST /approve, and that BALANCE_CONFLICT surfaces correctly.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useApproveRequest } from "@/src/data/useApproveRequest";
import { makeMockFetch } from "../helpers/mockFetch";

function wrap(qc) {
  function QueryWrapper({ children }) {
    return (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );
  }
  return QueryWrapper;
}

function newClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, refetchInterval: false },
      mutations: { retry: false },
    },
  });
}

describe("approval flow", () => {
  afterEach(() => vi.restoreAllMocks());

  it("re-reads authoritative balance and forwards it as expectedBalance", async () => {
    const observed = { authoritativeCalls: 0, approveBody: null };
    const mockFetch = makeMockFetch({
      "GET /api/hcm/balance": () => {
        observed.authoritativeCalls += 1;
        return {
          json: {
            employeeId: "emp-1",
            locationId: "nyc",
            balance: 7,
            fetchedAt: new Date().toISOString(),
          },
        };
      },
      "POST /api/hcm/approve": ({ body }) => {
        observed.approveBody = body;
        return {
          json: {
            id: "req-1",
            status: "approved",
            decidedAt: new Date().toISOString(),
          },
        };
      },
    });
    vi.stubGlobal("fetch", mockFetch);

    const qc = newClient();
    const { result } = renderHook(() => useApproveRequest(), { wrapper: wrap(qc) });
    await act(async () => {
      await result.current.mutateAsync({
        requestId: "req-1",
        employeeId: "emp-1",
        locationId: "nyc",
      });
    });

    expect(observed.authoritativeCalls).toBe(1);
    expect(observed.approveBody).toEqual({
      requestId: "req-1",
      expectedBalance: 7,
    });
  });

  it("surfaces BALANCE_CONFLICT to the caller", async () => {
    const mockFetch = makeMockFetch({
      "GET /api/hcm/balance": () => ({
        json: {
          employeeId: "emp-1",
          locationId: "nyc",
          balance: 7,
          fetchedAt: new Date().toISOString(),
        },
      }),
      "POST /api/hcm/approve": () => ({
        status: 409,
        json: {
          error: "Balance changed",
          code: "BALANCE_CONFLICT",
          currentBalance: 12,
        },
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const qc = newClient();
    const { result } = renderHook(() => useApproveRequest(), { wrapper: wrap(qc) });
    let captured = null;
    await act(async () => {
      try {
        await result.current.mutateAsync({
          requestId: "req-1",
          employeeId: "emp-1",
          locationId: "nyc",
        });
      } catch (err) {
        captured = err;
      }
    });
    expect(captured).toBeTruthy();
    expect(captured.code).toBe("BALANCE_CONFLICT");
  });
});
