import { LoadingState } from "@/src/components/LoadingState";

const meta = {
  title: "Shared/LoadingState",
  component: LoadingState,
};
export default meta;

export const Default = { name: "1. Loading", args: { label: "Loading…" } };
export const SlowHcm = {
  name: "18. Slow HCM Response",
  args: { label: "Waiting on HCM (response is slow)…" },
};
export const ManagerApprovalPending = {
  name: "13. Manager Approval Pending",
  args: { label: "Confirming with HCM…" },
};
