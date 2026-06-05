import { ManagerRequestTable } from "@/src/components/ManagerRequestTable";

const employees = [
  { id: "emp-1", name: "Ada Lovelace" },
  { id: "emp-2", name: "Grace Hopper" },
];
const locations = [
  { id: "nyc", name: "New York" },
  { id: "texas", name: "Texas" },
];
const requests = [
  {
    id: "req-1",
    employeeId: "emp-1",
    locationId: "nyc",
    days: 3,
    reason: "Vacation",
    status: "pending",
    submittedAt: new Date(Date.now() - 60_000).toISOString(),
  },
  {
    id: "req-2",
    employeeId: "emp-2",
    locationId: "texas",
    days: 1,
    reason: "Personal",
    status: "pending",
    submittedAt: new Date(Date.now() - 180_000).toISOString(),
  },
];

const meta = {
  title: "Manager/ManagerRequestTable",
  component: ManagerRequestTable,
  args: { employees, locations, onSelect: () => {} },
};
export default meta;

export const Loaded = {
  name: "3. Loaded",
  args: { requests },
};

export const Empty = {
  name: "2. Empty",
  args: { requests: [] },
};

export const Selected = {
  name: "Selected row",
  args: { requests, selectedId: "req-1" },
};
