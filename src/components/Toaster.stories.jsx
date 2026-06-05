import { useEffect } from "react";
import { Toaster } from "@/src/components/Toaster";
import { toast, useToastStore } from "@/src/state/useToastStore";

const meta = {
  title: "Shared/Toaster",
  component: Toaster,
};
export default meta;

function Seed({ type, title, description }) {
  useEffect(() => {
    useToastStore.getState().reset();
    toast[type](title, description, { durationMs: 0 });
    return () => useToastStore.getState().reset();
  }, [type, title, description]);
  return <Toaster />;
}

export const Success = {
  name: "Success",
  render: () => (
    <Seed
      type="success"
      title="Request confirmed"
      description="Your 3-day hold is recorded by HCM."
    />
  ),
};
export const Warning = {
  name: "Warning",
  render: () => (
    <Seed
      type="warning"
      title="Balance conflict"
      description="HCM reports a different balance — cache reconciled."
    />
  ),
};
export const Error = {
  name: "Error",
  render: () => (
    <Seed
      type="error"
      title="Network failure"
      description="Could not reach HCM."
    />
  ),
};
export const Info = {
  name: "Info",
  render: () => (
    <Seed
      type="info"
      title="Submitting…"
      description="Holding 2 days. Waiting for HCM."
    />
  ),
};
