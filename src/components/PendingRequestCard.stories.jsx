import { PendingRequestCard } from "@/src/components/PendingRequestCard";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";

const baseEntry = {
  clientId: "cli-1",
  employeeId: "emp-1",
  locationId: "nyc",
  days: 3,
  reason: "Vacation",
  createdAt: new Date(Date.now() - 8000).toISOString(),
};

const meta = {
  title: "Employee/PendingRequestCard",
  component: PendingRequestCard,
  args: { locationName: "New York", onDismiss: () => {} },
};
export default meta;

export const OptimisticPending = {
  name: "6. Optimistic Pending",
  args: { entry: { ...baseEntry, status: OPTIMISTIC_STATE.PENDING } },
};

export const OptimisticConfirmed = {
  name: "7. Optimistic Confirmed",
  args: { entry: { ...baseEntry, status: OPTIMISTIC_STATE.CONFIRMED } },
};

export const RolledBack = {
  name: "8. Optimistic Rolled Back",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.ROLLED_BACK,
      rollbackReason: "Could not confirm with HCM.",
    },
  },
};

export const HcmRejected = {
  name: "9. HCM Rejected",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.REJECTED,
      rollbackReason: "Insufficient balance.",
    },
  },
};

export const SilentFailure = {
  name: "10. HCM Silent Failure",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.SILENT_FAILURE,
      rollbackReason: "HCM said success but no balance change applied.",
    },
  },
};

export const Conflict = {
  name: "11. Conflict Detected",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.CONFLICT,
      rollbackReason: "Balance changed in HCM. Expected 7, got 12.",
    },
  },
};

export const NetworkFailure = {
  name: "17. Network Failure",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.NETWORK_ERROR,
      rollbackReason: "Could not reach HCM.",
    },
  },
};
