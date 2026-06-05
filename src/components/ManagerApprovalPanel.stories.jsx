import { ManagerApprovalPanel } from "@/src/components/ManagerApprovalPanel";

const baseRequest = {
  id: "req-1",
  employeeId: "emp-1",
  locationId: "nyc",
  days: 3,
  reason: "Vacation",
  submittedAt: new Date(Date.now() - 60_000).toISOString(),
};

const meta = {
  title: "Manager/ManagerApprovalPanel",
  component: ManagerApprovalPanel,
  args: {
    request: baseRequest,
    employeeName: "Ada Lovelace",
    locationName: "New York",
    liveBalance: 7,
    liveFetchedAt: new Date().toISOString(),
    isFetchingLive: false,
    approvalState: { status: "idle" },
    onApprove: () => {},
    onDeny: () => {},
  },
};
export default meta;

export const Idle = { name: "3. Loaded (idle)", args: {} };

export const ReadingAuthoritative = {
  name: "4. Fresh Balance (reading)",
  args: { isFetchingLive: true, liveBalance: null, liveFetchedAt: null },
};

export const ApprovalPending = {
  name: "13. Manager Approval Pending",
  args: { approvalState: { status: "pending" } },
};

export const ApprovalSuccess = {
  name: "14. Manager Approval Success",
  args: { approvalState: { status: "success" } },
};

export const ApprovalConflict = {
  name: "15. Manager Approval Conflict",
  args: {
    approvalState: {
      status: "conflict",
      error: {
        message: "Balance changed since approval started.",
        body: { code: "BALANCE_CONFLICT", currentBalance: 4 },
      },
    },
    liveBalance: 4,
  },
};

export const SlowHcm = {
  name: "18. Slow HCM Response",
  args: { isFetchingLive: true, liveBalance: null },
};

export const Empty = {
  name: "2. Empty (no selection)",
  args: { request: null },
};
