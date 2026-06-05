import { ErrorState } from "@/src/components/ErrorState";

const meta = {
  title: "Shared/ErrorState",
  component: ErrorState,
};
export default meta;

export const Default = {
  name: "16. Error State",
  args: {
    title: "Something went wrong",
    description: "HCM returned a 500. Retry?",
    onRetry: () => {},
  },
};

export const NetworkFailure = {
  name: "17. Network Failure",
  args: {
    title: "Network failure",
    description: "Could not reach HCM. Check your connection.",
    onRetry: () => {},
  },
};
