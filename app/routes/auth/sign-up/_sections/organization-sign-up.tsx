import { useState } from "react";
import { useFormik } from "formik";
import { CountrySelect } from "~/components/onboarding/country-select";
import { FormField } from "~/components/onboarding/form-field";
import { OnboardingProgress } from "~/components/onboarding/onboarding-progress";
import { AUTH_BUTTON_CLASS } from "~/components/auth/auth-page";
import { Button } from "~/components/ui/button";
import type { OrganizationSignupIntent } from "~/features/auth/intents";
import {
  administratorSchema,
  organizationDetailsSchema,
} from "~/features/auth/schemas";
import { useRegistrationBootstrap, useSignUp } from "~/features/auth/hooks";
import { TermsNotice } from "./terms-notice";

export function OrganizationSignUp({
  intent,
  onBack,
}: {
  intent: OrganizationSignupIntent;
  onBack: () => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const signUp = useSignUp();
  const bootstrap = useRegistrationBootstrap();

  const details = useFormik({
    initialValues: {
      organizationName: "",
      registrationNumber: "",
      contactEmail: "",
      contactPhone: "",
      country: "",
      state: "",
      address: "",
    },
    validationSchema: organizationDetailsSchema,
    onSubmit: () => setStep(2),
  });

  const admin = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: administratorSchema,
    onSubmit: (values) => {
      if (!bootstrap.data) return;
      const organization = details.values;
      signUp.mutate({
        phone: values.phone.trim(),
        payload: {
          intent,
          first_name: values.firstName.trim(),
          last_name: values.lastName.trim(),
          email: values.email.trim(),
          password: values.password,
          accepted_terms_version: bootstrap.data.terms.version,
          accepted_privacy_version: bootstrap.data.privacy.version,
          organization: {
            name: organization.organizationName.trim(),
            registration_number: organization.registrationNumber.trim(),
            contact_email: organization.contactEmail.trim(),
            contact_phone: organization.contactPhone.trim(),
            location: [
              organization.address,
              organization.state,
              organization.country,
            ]
              .map((part) => part.trim())
              .join(", "),
          },
        },
      });
    },
  });

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-[0_18px_55px_-35px_rgba(15,23,42,0.35)] sm:p-8">
      <button
        type="button"
        onClick={step === 1 ? onBack : () => setStep(1)}
        className="min-h-11 text-sm font-semibold text-blue-700"
      >
        {step === 1 ? "← Change account type" : "← Organization details"}
      </button>
      <OnboardingProgress currentStep={step} />
      {step === 1 ? (
        <>
          <StepHeading
            title="Organization Details"
            description="Fill in your organization details to begin your verification process."
          />
          <form
            onSubmit={details.handleSubmit}
            className="mt-6 space-y-5"
            noValidate
          >
            <FormField
              formik={details}
              name="organizationName"
              label="Organization Name"
              placeholder="Enter organization name..."
              autoComplete="organization"
            />
            <FormField
              formik={details}
              name="registrationNumber"
              label="Registration Number"
              placeholder="Enter registration number..."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                formik={details}
                name="contactEmail"
                label="Organization E-mail"
                type="email"
                placeholder="Enter email..."
              />
              <FormField
                formik={details}
                name="contactPhone"
                label="Organization Phone"
                type="tel"
                placeholder="Enter phone number..."
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <CountrySelect
                id="country"
                label="Country of Residence"
                value={details.values.country}
                onChange={(value) =>
                  void details.setFieldValue("country", value)
                }
                error={
                  details.touched.country ? details.errors.country : undefined
                }
              />
              <FormField
                formik={details}
                name="state"
                label="State"
                placeholder="Enter state..."
                autoComplete="address-level1"
              />
            </div>
            <FormField
              formik={details}
              name="address"
              label="Address"
              placeholder="Enter address..."
              autoComplete="street-address"
            />
            <Button type="submit" className={AUTH_BUTTON_CLASS}>
              Continue
            </Button>
          </form>
        </>
      ) : (
        <>
          <StepHeading
            title="Administrator Setup"
            description="Create an administrator account for your organization. This account will have full access to your account."
          />
          <form
            onSubmit={admin.handleSubmit}
            className="mt-6 space-y-5"
            noValidate
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                formik={admin}
                name="firstName"
                label="Admin First Name"
                autoComplete="given-name"
              />
              <FormField
                formik={admin}
                name="lastName"
                label="Admin Last Name"
                autoComplete="family-name"
              />
            </div>
            <FormField
              formik={admin}
              name="email"
              label="Admin E-mail"
              type="email"
              placeholder="Enter email..."
              autoComplete="email"
            />
            <FormField
              formik={admin}
              name="phone"
              label="Admin Phone Number"
              type="tel"
              placeholder="Enter phone number..."
              autoComplete="tel"
            />
            <FormField
              formik={admin}
              name="password"
              label="Password"
              type="password"
              placeholder="Enter your password..."
              autoComplete="new-password"
              hint="Use at least 8 characters."
            />
            <FormField
              formik={admin}
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password..."
              autoComplete="new-password"
            />
            <TermsNotice
              isError={bootstrap.isError}
              onRetry={() => void bootstrap.refetch()}
            />
            <Button
              type="submit"
              disabled={signUp.isPending || !bootstrap.data}
              className={AUTH_BUTTON_CLASS}
            >
              {signUp.isPending ? "Creating account…" : "Continue"}
            </Button>
          </form>
        </>
      )}
    </section>
  );
}

function StepHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}
