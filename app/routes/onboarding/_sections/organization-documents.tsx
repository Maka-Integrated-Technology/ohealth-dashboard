import { useState } from "react";
import { OnboardingProgress } from "~/components/onboarding/onboarding-progress";
import { OnboardingShell } from "~/components/onboarding/onboarding-shell";
import { SubmissionSuccess } from "~/components/onboarding/submission-success";
import { LogoutDialog } from "~/components/shared/logout-dialog";
import { DocumentsForm } from "~/components/verification/documents-form";
import type { AccountContext } from "~/features/auth/account-context";
import {
  useRefreshAccess,
  useSubmitOrganizationDocuments,
} from "~/features/verification/hooks";
import { ORGANIZATION_DOCUMENTS } from "~/features/verification/types";

export function OrganizationDocuments({
  membership,
}: {
  membership: AccountContext["memberships"][number];
}) {
  const [logoutOpen, setLogoutOpen] = useState(false);
  const submit = useSubmitOrganizationDocuments(membership.organization_id);
  const refresh = useRefreshAccess();

  if (submit.isSuccess)
    return (
      <OnboardingShell showLogo={false}>
        <SubmissionSuccess onGoToDashboard={() => refresh.mutate()} />
      </OnboardingShell>
    );

  return (
    <OnboardingShell showLogoText>
      <OnboardingProgress currentStep={3} />
      <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
        Verify Your Organization
      </h1>
      <p className="mx-auto mt-1.5 mb-6 max-w-sm text-sm break-words text-slate-500">
        To maintain a trusted healthcare ecosystem, we need valid credentials
        for {membership.organization_name}.
      </p>
      <DocumentsForm
        documents={ORGANIZATION_DOCUMENTS[membership.organization_type]}
        isPending={submit.isPending}
        error={submit.error}
        onSubmit={(files) => submit.mutate(files)}
      />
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
