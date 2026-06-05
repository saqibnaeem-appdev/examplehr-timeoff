import { StaleBadge } from "@/src/components/StaleBadge";
import { BALANCE_FRESHNESS } from "@/src/lib/constants";

const meta = {
  title: "Shared/StaleBadge",
  component: StaleBadge,
};
export default meta;

export const Fresh = {
  name: "4. Fresh Balance",
  args: { freshness: BALANCE_FRESHNESS.FRESH },
};
export const Refreshing = {
  name: "Refreshing",
  args: { freshness: BALANCE_FRESHNESS.REFRESHING },
};
export const Stale = {
  name: "5. Stale Balance",
  args: { freshness: BALANCE_FRESHNESS.STALE },
};
export const PendingConfirmation = {
  name: "6. Pending Confirmation",
  args: { freshness: BALANCE_FRESHNESS.PENDING_CONFIRMATION },
};
