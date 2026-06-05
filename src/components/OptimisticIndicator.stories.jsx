import { OptimisticIndicator } from "@/src/components/OptimisticIndicator";

const meta = {
  title: "Shared/OptimisticIndicator",
  component: OptimisticIndicator,
};
export default meta;

export const Default = { name: "6. Optimistic", args: { label: "Optimistic" } };
export const Pending = {
  name: "Pending hold",
  args: { label: "Hold: 3 days pending" },
};
