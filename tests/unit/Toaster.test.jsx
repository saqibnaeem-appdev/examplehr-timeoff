import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Toaster } from "@/src/components/Toaster";
import { toast, useToastStore } from "@/src/state/useToastStore";

describe("Toaster", () => {
  beforeEach(() => {
    useToastStore.getState().reset();
  });

  it("renders a toast that was added through the store", () => {
    act(() => toast.success("Saved", "Your changes are saved"));
    render(<Toaster />);
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByTestId("toast-success")).toBeInTheDocument();
  });

  it("dismisses when the close button is pressed", () => {
    let id;
    act(() => {
      id = toast.error("Boom", undefined, { durationMs: 0 });
    });
    render(<Toaster />);
    expect(screen.getByTestId(`toast-error`)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Dismiss notification/i));
    expect(screen.queryByText("Boom")).not.toBeInTheDocument();
    expect(id).toBeDefined();
  });
});
