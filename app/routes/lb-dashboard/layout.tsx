import { Outlet } from "react-router";
import { OrganizationGate } from "~/components/verification/organization-gate";

export default function LaboratoryPortalLayout() {
  return (
    <OrganizationGate type="laboratory">
      <Outlet />
    </OrganizationGate>
  );
}
