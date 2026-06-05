import { RequestStatusBanner } from "@/src/components/RequestStatusBanner";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";

const base = {
  clientId: "cli-1",
  days: 3,
  employeeId: "emp-1",
  locationId: "nyc",
  reason: "Vacation",
  createdAt: new Date().toISOString(),
};

const meta = {
  title: "Employee/RequestStatusBanner",
  component: RequestStatusBanner,
  args: { onDismiss: () => {} },
};
export default meta;

export const OptimisticPending = {
  name: "6. Optimistic Pending",
  args: { entry: { ...base, status: OPTIMISTIC_STATE.PENDING } },
};
export const OptimisticConfirmed = {
  name: "7. Optimistic Confirmed",
  args: { entry: { ...base, status: OPTIMISTIC_STATE.CONFIRMED } },
};
export const RolledBack = {
  name: "8. Optimistic Rolled Back",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.ROLLED_BACK,
      rollbackReason: "Could not confirm with HCM.",
    },
  },
};
export const HcmRejected = {
  name: "9. HCM Rejected",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.REJECTED,
      rollbackReason: "Insufficient balance.",
    },
  },
};
export const SilentFailure = {
  name: "10. HCM Silent Failure",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.SILENT_FAILURE,
      rollbackReason: "HCM acknowledged but did not apply the change.",
    },
  },
};
export const Conflict = {
  name: "11. Conflict Detected",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.CONFLICT,
      rollbackReason: "Balance changed in HCM mid-flight.",
    },
  },
};
export const NetworkError = {
  name: "17. Network Failure",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.NETWORK_ERROR,
      rollbackReason: "Network error talking to HCM.",
    },
  },
};
