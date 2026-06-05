/**
 * Drives the EmployeeDashboard with a scripted fetch mock to confirm the
 * happy-path UI: initial render shows balances, submitting a request flashes
 * the optimistic deduction, and after reconciliation the cache equals the
 * authoritative value.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen, waitFor, fireEvent } from "@testing-library/react";
import { renderWithQueryClient } from "../helpers/render";
import { EmployeeDashboard } from "@/src/dashboards/EmployeeDashboard";
import { makeMockFetch } from "../helpers/mockFetch";
import { usePendingRequestsStore } from "@/src/state/usePendingRequestsStore";
import { useToastStore } from "@/src/state/useToastStore";

const directory = {
  employees: [{ id: "emp-1", name: "Ada" }],
  locations: [{ id: "nyc", name: "New York" }],
};

describe("Employee dashboard", () => {
  beforeEach(() => {
    usePendingRequestsStore.getState().reset();
    useToastStore.getState().reset();
  });
  afterEach(() => vi.restoreAllMocks());

  it("renders balances and reconciles after submission", async () => {
    let liveBalance = 10;
    // A deferred promise blocks the POST so we can observe the optimistic
    // window before HCM confirms.
    let releaseSubmit;
    const submitGate = new Promise((r) => (releaseSubmit = r));

    const mockFetch = makeMockFetch({
      "GET /api/hcm/balances": () => ({
        json: {
          ...directory,
          balances: [{ employeeId: "emp-1", locationId: "nyc", balance: liveBalance }],
          fetchedAt: new Date().toISOString(),
        },
      }),
      "GET /api/hcm/requests": () => ({
        json: { fetchedAt: new Date().toISOString(), requests: [] },
      }),
      "POST /api/hcm/request": async ({ body }) => {
        await submitGate;
        liveBalance -= body.days;
        return {
          json: {
            id: "req-1",
            status: "pending",
            submittedAt: new Date().toISOString(),
            ...body,
          },
        };
      },
      "GET /api/hcm/balance": () => ({
        json: {
          employeeId: "emp-1",
          locationId: "nyc",
          balance: liveBalance,
          fetchedAt: new Date().toISOString(),
        },
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    renderWithQueryClient(<EmployeeDashboard />);

    await waitFor(() =>
      expect(screen.getByText("10 days")).toBeInTheDocument(),
    );

    const days = screen.getByLabelText(/Days/i);
    fireEvent.change(days, { target: { value: "3" } });
    fireEvent.submit(screen.getByTestId("time-off-form"));

    // Optimistic window — POST is gated, so we see the optimistic deduction
    // on the balance card AND the pending request card.
    await waitFor(() => {
      expect(screen.getByText("7 days")).toBeInTheDocument();
      expect(screen.getAllByTestId("optimistic-indicator").length).toBeGreaterThan(
        0,
      );
    });

    // Let HCM respond; reconciliation drops the optimistic *balance* indicator.
    releaseSubmit();

    await waitFor(() => {
      // The balance card no longer flagged optimistic — but the pending card
      // may show its CONFIRMED-state indicator. Use the balance card itself.
      const balanceCard = screen.getByTestId("balance-card");
      expect(balanceCard).not.toHaveAttribute(
        "data-freshness",
        "pending_confirmation",
      );
      expect(screen.getByText("7 days")).toBeInTheDocument();
    });
  });
});
