import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ManagerApprovalPanel } from "@/src/components/ManagerApprovalPanel";

const request = {
  id: "req-1",
  employeeId: "emp-1",
  locationId: "nyc",
  days: 3,
  reason: "Vacation",
  submittedAt: new Date().toISOString(),
};

describe("ManagerApprovalPanel", () => {
  it("shows empty state when no request selected", () => {
    render(<ManagerApprovalPanel />);
    expect(screen.getByTestId("manager-approval-panel")).toHaveTextContent(
      /Select a request/i,
    );
  });

  it("calls onApprove + onDeny", () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    render(
      <ManagerApprovalPanel
        request={request}
        employeeName="Ada"
        locationName="New York"
        liveBalance={7}
        liveFetchedAt={new Date().toISOString()}
        onApprove={onApprove}
        onDeny={onDeny}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Approve/i }));
    fireEvent.click(screen.getByRole("button", { name: /Deny/i }));
    expect(onApprove).toHaveBeenCalled();
    expect(onDeny).toHaveBeenCalled();
  });

  it("shows the conflict banner when approvalState is conflict", () => {
    render(
      <ManagerApprovalPanel
        request={request}
        liveBalance={4}
        liveFetchedAt={new Date().toISOString()}
        approvalState={{
          status: "conflict",
          error: { body: { code: "BALANCE_CONFLICT", currentBalance: 4 } },
        }}
      />,
    );
    expect(screen.getByTestId("conflict-banner")).toHaveTextContent(
      /Balance changed/i,
    );
  });

  it("displays pending state while approval is in flight", () => {
    render(
      <ManagerApprovalPanel
        request={request}
        liveBalance={7}
        liveFetchedAt={new Date().toISOString()}
        approvalState={{ status: "pending" }}
      />,
    );
    expect(screen.getByTestId("loading-state")).toHaveTextContent(
      /Confirming with HCM/i,
    );
    expect(screen.getByRole("button", { name: /Approve/i })).toBeDisabled();
  });
});
