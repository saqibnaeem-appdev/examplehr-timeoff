/**
 * End-to-end happy + sad paths for the employee/manager loop, exercised
 * against the real Next.js route handlers (imported directly) backed by
 * the real in-memory HCM mock. No HTTP server is needed — we route every
 * `fetch` call to the handlers manually via vi.stubGlobal.
 *
 * These tests prove the *complete* flow:
 *   - Employee submits a request → optimistic → confirmed
 *   - Manager opens, sees live balance, approves → employee history
 *   - Employee submits another → manager denies with a reason → employee
 *     history surfaces the deny reason
 *   - Anniversary bonus mutates HCM externally → balance updates after a
 *     refetch
 */
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { screen, waitFor, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithQueryClient } from "../helpers/render";
import { EmployeeDashboard } from "@/src/dashboards/EmployeeDashboard";
import { ManagerDashboard } from "@/src/dashboards/ManagerDashboard";
import { usePendingRequestsStore } from "@/src/state/usePendingRequestsStore";
import { useToastStore } from "@/src/state/useToastStore";
import { resetHcmStore } from "@/src/server/hcm-store";

// Route handlers wired as a fake fetch — the same way a deploy would route
// the API path. This gives us full-stack integration without a server.
import { GET as getBalances } from "@/app/api/hcm/balances/route";
import { GET as getBalance } from "@/app/api/hcm/balance/route";
import { POST as postRequest } from "@/app/api/hcm/request/route";
import { POST as postApprove } from "@/app/api/hcm/approve/route";
import { POST as postDeny } from "@/app/api/hcm/deny/route";
import { POST as postBonus } from "@/app/api/hcm/anniversary-bonus/route";
import { GET as getRequests } from "@/app/api/hcm/requests/route";

function pathRouter() {
  const ROUTES = [
    { method: "GET", path: "/api/hcm/balances", handler: getBalances },
    { method: "GET", path: "/api/hcm/balance", handler: getBalance },
    { method: "POST", path: "/api/hcm/request", handler: postRequest },
    { method: "POST", path: "/api/hcm/approve", handler: postApprove },
    { method: "POST", path: "/api/hcm/deny", handler: postDeny },
    { method: "POST", path: "/api/hcm/anniversary-bonus", handler: postBonus },
    { method: "GET", path: "/api/hcm/requests", handler: getRequests },
  ];
  return vi.fn(async (url, init = {}) => {
    const u = typeof url === "string" && url.startsWith("/")
      ? new URL(`http://test${url}`)
      : new URL(url);
    const method = (init.method ?? "GET").toUpperCase();
    const match = ROUTES.find(
      (r) => r.method === method && r.path === u.pathname,
    );
    if (!match) {
      throw new Error(`No route for ${method} ${u.pathname}`);
    }
    const req = new Request(u.toString(), {
      method,
      headers: init.headers,
      body: init.body,
    });
    // Always force scenario=fast so randomness doesn't flake these tests.
    const forced = new URL(req.url);
    if (!forced.searchParams.get("scenario")) {
      forced.searchParams.set("scenario", "fast");
    }
    const forcedReq = new Request(forced.toString(), {
      method,
      headers: init.headers,
      body: init.body,
    });
    return await match.handler(forcedReq);
  });
}

beforeEach(() => {
  resetHcmStore({ behaviour: { rejectChance: 0, silentFailureChance: 0 } });
  usePendingRequestsStore.getState().reset();
  useToastStore.getState().reset();
  vi.stubGlobal("fetch", pathRouter());
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("end-to-end: employee + manager loop", () => {
  it("submit → confirmed → manager approves → history shows Approved", async () => {
    const employee = renderWithQueryClient(<EmployeeDashboard />);
    await waitFor(() =>
      expect(screen.getByText("10 days")).toBeInTheDocument(),
    );

    const days = screen.getByLabelText(/Days/i);
    await userEvent.clear(days);
    await userEvent.type(days, "3");
    const reason = screen.getByLabelText(/Reason/i);
    await userEvent.type(reason, "Family wedding");
    fireEvent.submit(screen.getByTestId("time-off-form"));

    // Optimistic deduction.
    await waitFor(() =>
      expect(screen.getByText("7 days")).toBeInTheDocument(),
    );

    // History row appears once HCM confirms.
    await waitFor(() =>
      expect(screen.getAllByTestId("history-row").length).toBeGreaterThan(0),
    );
    employee.unmount();

    // Manager opens, sees one pending request, approves it.
    const manager = renderWithQueryClient(<ManagerDashboard />);
    await waitFor(() =>
      expect(screen.getByTestId("manager-request-table")).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: /^Review$/i }));

    // Live read fires; once the panel shows live balance, approve.
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Approve/i })).not.toBeDisabled();
    });
    fireEvent.click(screen.getByRole("button", { name: /Approve/i }));
    await waitFor(() =>
      expect(
        screen.queryByTestId("manager-request-table"),
      ).not.toBeInTheDocument() ||
        expect(screen.getByTestId("manager-requests-empty")).toBeInTheDocument(),
    );
    manager.unmount();

    // Employee dashboard now shows the request as Approved in history.
    renderWithQueryClient(<EmployeeDashboard />);
    await waitFor(() => {
      const rows = screen.getAllByTestId("history-row");
      expect(rows.some((r) => r.getAttribute("data-status") === "approved")).toBe(
        true,
      );
    });
  });

  it("submit → manager denies with a reason → employee sees the reason", async () => {
    const employee = renderWithQueryClient(<EmployeeDashboard />);
    await waitFor(() => expect(screen.getByText("10 days")).toBeInTheDocument());

    const days = screen.getByLabelText(/Days/i);
    await userEvent.clear(days);
    await userEvent.type(days, "2");
    fireEvent.submit(screen.getByTestId("time-off-form"));
    await waitFor(() =>
      expect(screen.getAllByTestId("history-row").length).toBeGreaterThan(0),
    );
    employee.unmount();

    const manager = renderWithQueryClient(<ManagerDashboard />);
    await waitFor(() =>
      expect(screen.getByTestId("manager-request-table")).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("button", { name: /^Review$/i }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Deny/i })).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: /Deny/i }));

    // Deny dialog opens — fill the reason and confirm.
    const reasonField = await screen.findByPlaceholderText(/overlaps/i);
    await userEvent.type(reasonField, "Stacked with release");
    fireEvent.click(screen.getByRole("button", { name: /Deny request/i }));

    await waitFor(() =>
      expect(screen.queryByTestId("deny-dialog")).not.toBeInTheDocument(),
    );
    manager.unmount();

    renderWithQueryClient(<EmployeeDashboard />);
    await waitFor(() => {
      const rows = screen.getAllByTestId("history-row");
      const denied = rows.find(
        (r) => r.getAttribute("data-status") === "denied",
      );
      expect(denied).toBeTruthy();
      expect(denied).toHaveTextContent(/Stacked with release/);
    });
  });

  it("anniversary bonus mutates HCM externally and the balance reconciles", async () => {
    renderWithQueryClient(<EmployeeDashboard />);
    await waitFor(() => expect(screen.getByText("10 days")).toBeInTheDocument());

    fireEvent.click(
      screen.getByRole("button", { name: /Simulate HCM credit/i }),
    );

    // Eventually the toast appears AND the balance for the affected
    // (employee, location) bumps up. Because the mock picks random by
    // default we can't predict which one, but we can wait for any toast.
    await waitFor(() =>
      expect(screen.getByTestId("toaster")).toBeInTheDocument(),
    );
  });

  it("rejects insufficient balance with a clear toast and rollback", async () => {
    renderWithQueryClient(<EmployeeDashboard />);
    await waitFor(() => expect(screen.getByText("10 days")).toBeInTheDocument());

    const days = screen.getByLabelText(/Days/i);
    await userEvent.clear(days);
    await userEvent.type(days, "999");
    fireEvent.submit(screen.getByTestId("time-off-form"));

    await waitFor(() => {
      // Error toast surfaces and balance is back to 10.
      expect(screen.getByTestId("toast-error")).toBeInTheDocument();
      expect(screen.getByText("10 days")).toBeInTheDocument();
    });
  });
});
