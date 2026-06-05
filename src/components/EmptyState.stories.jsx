import { EmptyState } from "@/src/components/EmptyState";

const meta = {
  title: "Shared/EmptyState",
  component: EmptyState,
};
export default meta;

export const Default = {
  name: "2. Empty",
  args: {
    title: "No balances yet",
    description: "HCM has not returned any balances.",
  },
};
