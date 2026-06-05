import { EmployeeDashboard } from "@/src/dashboards/EmployeeDashboard";
import { NavBar } from "@/src/components/NavBar";

export const metadata = {
  title: "Employee · ExampleHR",
};

export default function EmployeeRoute() {
  return (
    <>
      <NavBar active="employee" />
      <EmployeeDashboard />
    </>
  );
}
