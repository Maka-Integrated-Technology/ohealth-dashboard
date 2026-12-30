import { useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { WorkspaceLoading } from "~/components/auth/auth-gate";
import { OnboardingProgress } from "~/components/onboarding/onboarding-progress";
import { OnboardingShell } from "~/components/onboarding/onboarding-shell";
import { SubmissionSuccess } from "~/components/onboarding/submission-success";
import { EnableMfaDialog } from "~/components/settings/mfa-dialogs";
import { LogoutDialog } from "~/components/shared/logout-dialog";
import { Button } from "~/components/ui/button";
import { DocumentsForm } from "~/components/verification/documents-form";
import type { AccountContext } from "~/features/auth/account-context";
import { useLogout } from "~/features/auth/hooks";
import {
  useOrganizationVerification,
  useRefreshAccess,
  useSubmitOrganizationDocuments,
} from "~/features/verification/hooks";
import { ORGANIZATION_DOCUMENTS } from "~/features/verification/types";

export function OrganizationDocuments({
  membership,
}: {
  membership: AccountContext["memberships"][number];
}) {
  const verification = useOrganizationVerification(membership.organization_id);
  const submit = useSubmitOrganizationDocuments(membership.organization_id);
  const refresh = useRefreshAccess();

  if (submit.isSuccess)
    return (
      <OnboardingShell showLogo={false}>
        <SubmissionSuccess onGoToDashboard={() => refresh.mutate()} />
      </OnboardingShell>
    );

  if (verification.isLoading) return <WorkspaceLoading />;
  // Owners and admins are refused here until they turn on two-factor.
  if (
    isAxiosError(verification.error) &&
    verification.error.response?.status === 403
  )
    return <SecureAccount />;

  return (
    <StepLayout
      title="Verify Your Organization"
      description={`To maintain a trusted healthcare ecosystem, we need valid credentials for ${membership.organization_name}.`}
    >
      <DocumentsForm
        documents={ORGANIZATION_DOCUMENTS[membership.organization_type]}
        isPending={submit.isPending}
        error={submit.error}
        onSubmit={(files) => submit.mutate(files)}
      />
    </StepLayout>
  );
}

function SecureAccount() {
  const [open, setOpen] = useState(false);
  const { mutate: logout } = useLogout();

  return (
    <StepLayout
      title="Secure Your Account"
      description="Organization administrators need two-factor authentication before submitting documents. You will sign in again once it is on."
    >
      <Button
        onClick={() => setOpen(true)}
        className="h-12 w-full rounded-xl bg-blue-600 font-semibold hover:bg-blue-700"
      >
        Set up two-factor authentication
      </Button>
      {open ? (
        <EnableMfaDialog
          onClose={() => setOpen(false)}
          onChanged={() => logout()}
        />
      ) : null}
    </StepLayout>
  );
}

function StepLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <OnboardingShell showLogoText>
      <OnboardingProgress currentStep={3} />
      <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
        {title}
      </h1>
      <p className="mx-auto mt-1.5 mb-6 max-w-sm text-sm break-words text-slate-500">
        {description}
      </p>
      {children}
      <button
        type="button"
        onClick={() => setLogoutOpen(true)}
        className="mt-5 min-h-11 text-sm font-semibold text-slate-600"
      >
        Finish later and log out
      </button>
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </OnboardingShell>
  );
}
