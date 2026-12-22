import { Navigate } from "react-router";
import { AuthGate, WorkspaceLoading } from "~/components/auth/auth-gate";
import { OrganizationStatus } from "~/components/verification/organization-gate";
import type { AccountContext } from "~/features/auth/account-context";
import { useMe } from "~/features/auth/hooks";
import {
  findMembership,
  isActiveProfessional,
  resolvePostAuthRoute,
  ROLE_BASE,
} from "~/features/auth/resolve-post-auth-route";
import { ProfessionalOnboardingPage } from "~/features/professional-onboarding/page";
import {
  useProfessionalVerification,
  useRefreshAccess,
} from "~/features/verification/hooks";
import { OrganizationDocuments } from "./_sections/organization-documents";

export default function OnboardingPage() {
  return (
    <AuthGate>
      <OnboardingFlow />
    </AuthGate>
  );
}

function OnboardingFlow() {
  const context = useMe().data?.account_context;
  if (!context) return <WorkspaceLoading />;

  const membership = findMembership(context);
  if (membership?.organization_verification_status === "pending")
    return membership.role === "member" ? (
      <OrganizationStatus membership={membership} />
    ) : (
      <OrganizationDocuments membership={membership} />
    );
  if (!membership && isActiveProfessional(context))
    return <ProfessionalFlow context={context} />;
  return <Navigate to={resolvePostAuthRoute(context).path} replace />;
}

function ProfessionalFlow({ context }: { context: AccountContext }) {
  const status = context.professional?.verification_status;
  const verification = useProfessionalVerification(status === "pending");
  const refresh = useRefreshAccess();

  if (verification.isLoading) return <WorkspaceLoading />;
  if (
    status === "verified" ||
    status === "rejected" ||
    verification.data?.documents_complete
  )
    return <Navigate to={ROLE_BASE.professional} replace />;

  const { account } = context;
  return (
    <ProfessionalOnboardingPage
      defaults={{
        firstName: account.first_name,
        lastName: account.last_name,
        email: account.email,
        phoneNumber: account.profile.phone ?? "",
        country: account.profile.country ?? "",
      }}
      onDashboardRedirect={() => refresh.mutate()}
    />
  );
}
