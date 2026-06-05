import { RequestHistoryRow } from "@/src/components/RequestHistoryRow";

const meta = {
  title: "Employee/RequestHistoryRow",
  component: RequestHistoryRow,
  args: { locationName: "New York" },
};
export default meta;

const base = {
  id: "req-1",
  employeeId: "emp-1",
  locationId: "nyc",
  days: 3,
  reason: "Family wedding",
  submittedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
};

export const Pending = {
  name: "Pending (awaiting manager)",
  args: { request: { ...base, status: "pending" } },
};

export const Approved = {
  name: "Approved",
  args: {
    request: {
      ...base,
      status: "approved",
      decidedAt: new Date(Date.now() - 60_000).toISOString(),
    },
  },
};

export const Denied = {
  name: "Denied with reason",
  args: {
    request: {
      ...base,
      status: "denied",
      decidedAt: new Date(Date.now() - 60_000).toISOString(),
      denyReason: "Overlaps with release week — please reschedule.",
    },
  },
};
