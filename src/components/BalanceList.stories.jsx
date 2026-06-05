import { BalanceList } from "@/src/components/BalanceList";
import { BALANCE_FRESHNESS } from "@/src/lib/constants";

const sampleBalances = [
  { locationId: "nyc", locationName: "New York", balance: 10 },
  { locationId: "tx", locationName: "Texas", balance: 5 },
  { locationId: "ca", locationName: "California", balance: 15 },
];

const meta = {
  title: "Employee/BalanceList",
  component: BalanceList,
};
export default meta;

export const Loading = {
  name: "1. Loading",
  args: { status: "loading" },
};

export const Empty = {
  name: "2. Empty",
  args: { status: "empty", balances: [] },
};

export const Loaded = {
  name: "3. Loaded",
  args: {
    status: "loaded",
    balances: sampleBalances,
    fetchedAt: new Date().toISOString(),
    freshness: BALANCE_FRESHNESS.FRESH,
  },
};

export const StaleAcrossList = {
  name: "5. Stale Balance (list)",
  args: {
    status: "loaded",
    balances: sampleBalances,
    fetchedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
    freshness: BALANCE_FRESHNESS.STALE,
  },
};

export const OptimisticInList = {
  name: "6. Optimistic Pending (list)",
  args: {
    status: "loaded",
    balances: [
      { ...sampleBalances[0], pendingDays: 3, isOptimistic: true },
      sampleBalances[1],
      sampleBalances[2],
    ],
    fetchedAt: new Date().toISOString(),
    freshness: BALANCE_FRESHNESS.PENDING_CONFIRMATION,
  },
};

export const ErrorLoading = {
  name: "16. Error State",
  args: {
    status: "error",
    errorMessage: "HCM returned 500.",
    onRetry: () => {},
  },
};
