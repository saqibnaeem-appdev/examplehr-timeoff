import { ManagerDashboard } from "@/src/dashboards/ManagerDashboard";
import { NavBar } from "@/src/components/NavBar";

export const metadata = {
  title: "Manager · ExampleHR",
};

export default function ManagerRoute() {
  return (
    <>
      <NavBar active="manager" />
      <ManagerDashboard />
    </>
  );
}
