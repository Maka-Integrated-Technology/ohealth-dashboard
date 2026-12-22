import React from "react";

import { useProfessionalOnboarding } from "./hooks";
import type { OnboardingFormValues } from "./types";
import { OnboardingShell } from "~/components/onboarding/onboarding-shell";
import { StepOneAccount } from "~/components/onboarding/step-one-account";
import { StepTwoPractice } from "~/components/onboarding/step-two-practice";
import { StepThreeVerification } from "~/components/onboarding/step-three-verification";
import { SubmissionSuccess } from "~/components/onboarding/submission-success";

interface ProfessionalOnboardingPageProps {
  defaults?: Partial<OnboardingFormValues>;
  onDashboardRedirect?: () => void;
}

export const ProfessionalOnboardingPage: React.FC<
  ProfessionalOnboardingPageProps
> = ({ defaults, onDashboardRedirect }) => {
  const {
    currentStep,
    formValues,
    isSubmitting,
    submissionResult,
    submissionError,
    updateFormValues,
    setDocument,
    goToNextStep,
    goToPreviousStep,
    handleFinalSubmit,
  } = useProfessionalOnboarding(defaults);

  const showBack = currentStep === 2 || currentStep === 3;

  return (
    <OnboardingShell
      showBack={showBack}
      onBack={goToPreviousStep}
      showLogo={currentStep !== "success"}
      showLogoText={currentStep === 1 || currentStep === 2 || currentStep === 3}
    >
      {currentStep === 1 && (
        <StepOneAccount
          initialValues={formValues}
          onContinue={(values) => {
            updateFormValues(values);
            goToNextStep();
          }}
        />
      )}

      {currentStep === 2 && (
        <StepTwoPractice
          initialValues={formValues}
          onContinue={(values) => {
            updateFormValues(values);
            goToNextStep();
          }}
        />
      )}

      {currentStep === 3 && (
        <StepThreeVerification
          initialValues={formValues}
          isSubmitting={isSubmitting}
          submissionError={submissionError}
          onSetDocument={setDocument}
          onSubmit={handleFinalSubmit}
        />
      )}

      {currentStep === "success" && (
        <SubmissionSuccess
          applicationId={submissionResult?.applicationId}
          onGoToDashboard={() => {
            onDashboardRedirect?.();
          }}
        />
      )}
    </OnboardingShell>
  );
};
