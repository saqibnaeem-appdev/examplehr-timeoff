import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimeOffRequestForm } from "@/src/components/TimeOffRequestForm";

const employees = [{ id: "emp-1", name: "Ada" }];
const locations = [{ id: "nyc", name: "New York" }];

describe("TimeOffRequestForm", () => {
  it("validates non-positive day counts", async () => {
    const onSubmit = vi.fn();
    render(
      <TimeOffRequestForm
        employees={employees}
        locations={locations}
        onSubmit={onSubmit}
      />,
    );
    const days = screen.getByLabelText(/Days/i);
    await userEvent.clear(days);
    await userEvent.type(days, "0");
    fireEvent.submit(screen.getByTestId("time-off-form"));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/positive number/i);
  });

  it("emits the form values on submit", async () => {
    const onSubmit = vi.fn();
    render(
      <TimeOffRequestForm
        employees={employees}
        locations={locations}
        onSubmit={onSubmit}
      />,
    );
    const days = screen.getByLabelText(/Days/i);
    await userEvent.clear(days);
    await userEvent.type(days, "4");
    const reason = screen.getByLabelText(/Reason/i);
    await userEvent.type(reason, "Vacation");
    fireEvent.submit(screen.getByTestId("time-off-form"));
    expect(onSubmit).toHaveBeenCalledWith({
      employeeId: "emp-1",
      locationId: "nyc",
      days: 4,
      reason: "Vacation",
    });
  });

  it("disables the submit button while submitting", () => {
    render(
      <TimeOffRequestForm
        employees={employees}
        locations={locations}
        isSubmitting
        onSubmit={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: /Submitting/i })).toBeDisabled();
  });
});
