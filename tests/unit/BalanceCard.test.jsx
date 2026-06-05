import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BalanceCard } from "@/src/components/BalanceCard";
import { BALANCE_FRESHNESS } from "@/src/lib/constants";

describe("BalanceCard", () => {
  it("renders the location and balance in days", () => {
    render(
      <BalanceCard
        locationName="New York"
        balance={10}
        freshness={BALANCE_FRESHNESS.FRESH}
        fetchedAt={new Date().toISOString()}
      />,
    );
    expect(screen.getByText("New York")).toBeInTheDocument();
    expect(screen.getByText("10 days")).toBeInTheDocument();
  });

  it("shows the optimistic deduction and pending hold when isOptimistic", () => {
    render(
      <BalanceCard
        locationName="Texas"
        balance={5}
        pendingDays={2}
        isOptimistic
        freshness={BALANCE_FRESHNESS.PENDING_CONFIRMATION}
        fetchedAt={new Date().toISOString()}
      />,
    );
    // 5 - 2 = 3
    expect(screen.getByText("3 days")).toBeInTheDocument();
    expect(screen.getByLabelText(/previous balance/i)).toHaveTextContent("5 days");
    expect(screen.getByTestId("optimistic-indicator")).toHaveTextContent(
      "Hold: 2 days pending",
    );
  });

  it("uses singular 'day' for value 1", () => {
    render(
      <BalanceCard
        locationName="California"
        balance={1}
        freshness={BALANCE_FRESHNESS.FRESH}
        fetchedAt={new Date().toISOString()}
      />,
    );
    expect(screen.getByText("1 day")).toBeInTheDocument();
  });
});
