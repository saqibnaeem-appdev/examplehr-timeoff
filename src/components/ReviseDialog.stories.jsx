import { fn } from "storybook/test";
import { ReviseDialog } from "@/src/components/ReviseDialog";

const meta = {
  title: "Manager/ReviseDialog",
  component: ReviseDialog,
  args: {
    open: true,
    employeeName: "Ada Lovelace",
    locationName: "New York",
    currentBalance: 7,
    isSubmitting: false,
    onCancel: fn(),
    onConfirm: fn(),
  },
};
export default meta;

export const ApprovedToDeny = {
  name: "Approved → revise to denied",
  args: {
    request: {
      id: "r1",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "Vacation",
      status: "approved",
      submittedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
    },
  },
};

export const DeniedToApprove = {
  name: "Denied → revise to approved",
  args: {
    request: {
      id: "r2",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "Vacation",
      status: "denied",
      denyReason: "Stacked with release",
      submittedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
    },
  },
};

export const Submitting = {
  name: "Saving…",
  args: {
    isSubmitting: true,
    request: {
      id: "r3",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "Vacation",
      status: "approved",
      submittedAt: new Date().toISOString(),
    },
  },
};
