import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StaleBadge } from "@/src/components/StaleBadge";
import { BALANCE_FRESHNESS } from "@/src/lib/constants";

describe("StaleBadge", () => {
  it.each([
    [BALANCE_FRESHNESS.FRESH, "Fresh"],
    [BALANCE_FRESHNESS.REFRESHING, "Refreshing"],
    [BALANCE_FRESHNESS.STALE, "Stale"],
    [BALANCE_FRESHNESS.PENDING_CONFIRMATION, "Pending confirmation"],
  ])("renders %s badge", (freshness, label) => {
    render(<StaleBadge freshness={freshness} />);
    expect(screen.getByTestId("stale-badge")).toHaveTextContent(label);
    expect(screen.getByTestId("stale-badge")).toHaveAttribute(
      "data-freshness",
      freshness,
    );
  });
});
