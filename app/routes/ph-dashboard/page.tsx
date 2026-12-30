import { usePharmacyOverview } from "~/features/pharmacy/hooks";
import { useOrganization } from "~/features/auth/use-organization";
import { LoadFailed, PageContainer } from "./_sections/_primitives";
import { EmptyDashboard } from "./_sections/empty-dashboard";
import { OverviewDashboard } from "./_sections/overview-dashboard";

export default function PharmacyDashboard() {
  const { name } = useOrganization("pharmacy");
  const { data, isError } = usePharmacyOverview();

  if (isError)
    return (
      <PageContainer>
        <LoadFailed what="your dashboard" />
      </PageContainer>
    );
  if (data?.stats.totalMedicines === 0 && data.recentOrders.length === 0)
    return <EmptyDashboard name={name} />;
  return <OverviewDashboard name={name} overview={data} />;
}
