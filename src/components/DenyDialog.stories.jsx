import { fn, expect, userEvent, within } from "storybook/test";
import { DenyDialog } from "@/src/components/DenyDialog";

const meta = {
  title: "Manager/DenyDialog",
  component: DenyDialog,
  args: {
    open: true,
    request: { id: "req-1", days: 3 },
    employeeName: "Ada Lovelace",
    onCancel: fn(),
    onConfirm: fn(),
  },
};
export default meta;

export const Default = { name: "Open" };

export const Closed = {
  name: "Closed",
  args: { open: false },
};

export const FillReasonAndConfirm = {
  name: "Interaction · deny with reason",
  args: { onConfirm: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const textarea = await canvas.findByPlaceholderText(/Overlaps/i);
    await userEvent.type(textarea, "Stacked with launch");
    await userEvent.click(canvas.getByRole("button", { name: /Deny request/i }));
    await expect(args.onConfirm).toHaveBeenCalledWith("Stacked with launch");
  },
};
