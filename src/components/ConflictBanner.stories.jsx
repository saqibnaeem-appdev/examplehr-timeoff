import { ConflictBanner } from "@/src/components/ConflictBanner";

const meta = {
  title: "Shared/ConflictBanner",
  component: ConflictBanner,
  args: { title: "Banner title", description: "Description text." },
};
export default meta;

export const ExternalUpdate = {
  name: "12. Balance Updated Externally",
  args: {
    tone: "external",
    title: "Balance changed in HCM",
    description: "An anniversary bonus added +5 days while you were here.",
  },
};
export const Conflict = {
  name: "11. Conflict Detected",
  args: {
    tone: "conflict",
    title: "Conflict detected",
    description: "Authoritative balance disagrees with our cached value.",
  },
};
export const Silent = {
  name: "10. HCM Silent Failure",
  args: {
    tone: "silent",
    title: "Could not confirm with HCM",
    description: "We have rolled back the optimistic state.",
  },
};
export const Rejected = {
  name: "9. HCM Rejected",
  args: {
    tone: "rejected",
    title: "HCM rejected the request",
    description: "Insufficient balance.",
  },
};
