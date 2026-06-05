import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DenyDialog } from "@/src/components/DenyDialog";

describe("DenyDialog", () => {
  it("does not render when closed", () => {
    render(<DenyDialog open={false} />);
    expect(screen.queryByTestId("deny-dialog")).not.toBeInTheDocument();
  });

  it("renders and calls onConfirm with the reason on submit", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <DenyDialog
        open
        request={{ id: "r1", days: 3 }}
        employeeName="Ada"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    const reason = screen.getByPlaceholderText(/overlaps/i);
    await userEvent.type(reason, "Stacked PTO");
    fireEvent.click(screen.getByRole("button", { name: /Deny request/i }));
    expect(onConfirm).toHaveBeenCalledWith("Stacked PTO");
  });

  it("calls onCancel on the cancel button", () => {
    const onCancel = vi.fn();
    render(
      <DenyDialog
        open
        request={{ id: "r1", days: 2 }}
        onCancel={onCancel}
        onConfirm={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(onCancel).toHaveBeenCalled();
  });
});
