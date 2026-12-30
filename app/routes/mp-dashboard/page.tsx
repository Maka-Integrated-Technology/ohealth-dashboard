import { useMe } from "~/features/auth/hooks";
import { UnverifiedDashboard } from "./_sections/unverified-dashboard";
import { VerifiedDashboard } from "./_sections/verified-dashboard";

export default function MpDashboardPage() {
  const professional = useMe().data?.account_context.professional;
  return professional?.verification_status === "verified" ? (
    <VerifiedDashboard />
  ) : (
    <UnverifiedDashboard
      rejected={professional?.verification_status === "rejected"}
    />
  );
}
