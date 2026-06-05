import { BalanceCard } from "@/src/components/BalanceCard";
import { BALANCE_FRESHNESS } from "@/src/lib/constants";

const meta = {
  title: "Employee/BalanceCard",
  component: BalanceCard,
  args: {
    locationName: "New York",
    balance: 10,
    pendingDays: 0,
    isOptimistic: false,
    isError: false,
    fetchedAt: new Date().toISOString(),
    freshness: BALANCE_FRESHNESS.FRESH,
  },
};
export default meta;

export const FreshBalance = { name: "4. Fresh Balance" };

export const StaleBalance = {
  name: "5. Stale Balance",
  args: {
    freshness: BALANCE_FRESHNESS.STALE,
    fetchedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  },
};

export const OptimisticPending = {
  name: "6. Optimistic Pending",
  args: {
    isOptimistic: true,
    pendingDays: 3,
    freshness: BALANCE_FRESHNESS.PENDING_CONFIRMATION,
  },
};

export const Refreshing = {
  name: "Refreshing",
  args: { freshness: BALANCE_FRESHNESS.REFRESHING },
};

export const EmptyBalance = {
  name: "Empty (0 days)",
  args: { balance: 0 },
};
