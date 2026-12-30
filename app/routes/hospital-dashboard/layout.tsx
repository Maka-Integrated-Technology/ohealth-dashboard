import { Outlet } from "react-router";
import { OrganizationGate } from "~/components/verification/organization-gate";

export default function HospitalDashboardLayout() {
  return (
    <OrganizationGate type="hospital">
      <Outlet />
    </OrganizationGate>
  );
}
