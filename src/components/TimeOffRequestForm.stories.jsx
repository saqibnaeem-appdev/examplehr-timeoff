import { fn, expect, userEvent, within } from "storybook/test";
import { TimeOffRequestForm } from "@/src/components/TimeOffRequestForm";

const employees = [
  { id: "emp-1", name: "Ada Lovelace" },
  { id: "emp-2", name: "Grace Hopper" },
];
const locations = [
  { id: "nyc", name: "New York" },
  { id: "texas", name: "Texas" },
];

const meta = {
  title: "Employee/TimeOffRequestForm",
  component: TimeOffRequestForm,
  args: { employees, locations, onSubmit: fn() },
};
export default meta;

export const Default = { name: "3. Loaded" };

export const Submitting = {
  name: "6. Optimistic Pending (submitting)",
  args: { isSubmitting: true },
};

export const FillAndSubmit = {
  name: "Interaction · submit request",
  args: { onSubmit: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const daysInput = canvas.getByLabelText(/Days/i);
    await userEvent.clear(daysInput);
    await userEvent.type(daysInput, "2");
    const reasonInput = canvas.getByLabelText(/Reason/i);
    await userEvent.type(reasonInput, "PTO");
    await userEvent.click(canvas.getByRole("button", { name: /Submit request/i }));
    await expect(args.onSubmit).toHaveBeenCalled();
  },
};
