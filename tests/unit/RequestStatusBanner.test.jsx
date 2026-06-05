import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RequestStatusBanner } from "@/src/components/RequestStatusBanner";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";

const baseEntry = {
  clientId: "cli-1",
  days: 3,
  reason: "PTO",
  createdAt: new Date().toISOString(),
};

describe("RequestStatusBanner", () => {
  it("renders nothing when entry is null", () => {
    const { container } = render(<RequestStatusBanner entry={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    OPTIMISTIC_STATE.PENDING,
    OPTIMISTIC_STATE.CONFIRMED,
    OPTIMISTIC_STATE.REJECTED,
    OPTIMISTIC_STATE.SILENT_FAILURE,
    OPTIMISTIC_STATE.CONFLICT,
    OPTIMISTIC_STATE.NETWORK_ERROR,
    OPTIMISTIC_STATE.ROLLED_BACK,
  ])("renders a banner for status %s", (status) => {
    render(<RequestStatusBanner entry={{ ...baseEntry, status }} />);
    expect(screen.getByTestId("conflict-banner")).toBeInTheDocument();
  });

  it("calls onDismiss when the rejected banner button is clicked", () => {
    const onDismiss = vi.fn();
    render(
      <RequestStatusBanner
        entry={{
          ...baseEntry,
          status: OPTIMISTIC_STATE.REJECTED,
          rollbackReason: "Insufficient balance",
        }}
        onDismiss={onDismiss}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Got it/i }));
    expect(onDismiss).toHaveBeenCalledWith("cli-1");
  });
});
