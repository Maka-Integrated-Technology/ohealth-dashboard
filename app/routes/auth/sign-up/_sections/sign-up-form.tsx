import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { PasswordInput } from "~/components/shared/password-input";
import { GoogleSignInButton } from "~/features/auth/google-sign-in-button";
import { SignupIntentSelector } from "~/features/auth/signup-intent-selector";
import {
  isOrganizationIntent,
  type SignupIntent,
} from "~/features/auth/intents";
import { useRegistrationBootstrap, useSignUp } from "~/features/auth/hooks";

export function SignUpForm() {
  const signUp = useSignUp();
  const bootstrap = useRegistrationBootstrap();
  const [step, setStep] = useState<"intent" | "details">("intent");
  const [intent, setIntent] = useState<SignupIntent>("healthcare_professional");
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    organizationName: "",
    registrationNumber: "",
    location: "",
    contactEmail: "",
    contactPhone: "",
  });
  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bootstrap.data) return;
    const common = {
      first_name: values.firstName.trim(),
      last_name: values.lastName.trim(),
      email: values.email.trim(),
      password: values.password,
      accepted_terms_version: bootstrap.data.terms.version,
      accepted_privacy_version: bootstrap.data.privacy.version,
    };
    signUp.mutate(
      isOrganizationIntent(intent)
        ? {
            ...common,
            intent,
            organization: {
              name: values.organizationName.trim(),
              registration_number: values.registrationNumber.trim(),
              location: values.location.trim(),
              contact_email: values.contactEmail.trim(),
              ...(values.contactPhone.trim()
                ? { contact_phone: values.contactPhone.trim() }
                : {}),
            },
          }
        : { ...common, intent }
    );
  }

  if (step === "intent")
    return (
      <>
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_55px_-35px_rgba(15,23,42,0.35)] sm:p-8">
          <SignupIntentSelector
            value={intent}
            onChange={setIntent}
            onContinue={() => setStep("details")}
          />
        </section>
        <Footer />
      </>
    );
  return (
    <>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-[0_18px_55px_-35px_rgba(15,23,42,0.35)] sm:p-8">
        <button
          type="button"
          onClick={() => setStep("intent")}
          className="min-h-11 text-sm font-semibold text-blue-700"
        >
          ← Change account type
        </button>
        <div className="mt-4 border-b border-slate-100 pb-5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">
            Create your account
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Enter your details to continue.
          </p>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="First name"
              value={values.firstName}
              onChange={set("firstName")}
              required
            />
            <Field
              label="Last name"
              value={values.lastName}
              onChange={set("lastName")}
              required
            />
          </div>
          {isOrganizationIntent(intent) ? (
            <>
              <Field
                label="Organization name"
                value={values.organizationName}
                onChange={set("organizationName")}
                required
              />
              <Field
                label="Registration number"
                value={values.registrationNumber}
                onChange={set("registrationNumber")}
                required
              />
              <Field
                label="Location"
                value={values.location}
                onChange={set("location")}
                required
              />
              <Field
                label="Organization email"
                type="email"
                value={values.contactEmail}
                onChange={set("contactEmail")}
                required
              />
              <Field
                label="Organization phone (optional)"
                type="tel"
                value={values.contactPhone}
                onChange={set("contactPhone")}
              />
            </>
          ) : null}
          <Field
            label="Email address"
            type="email"
            value={values.email}
            onChange={set("email")}
            required
            autoComplete="email"
          />
          <div className="space-y-2">
            <label
              htmlFor="signup-password"
              className="text-sm font-medium text-slate-800"
            >
              Password
            </label>
            <PasswordInput
              id="signup-password"
              required
              minLength={15}
              autoComplete="new-password"
              placeholder="Create a password"
              value={values.password}
              onChange={(event) => set("password")(event.target.value)}
              className="h-12 rounded-xl bg-slate-50 px-4"
            />
            <p className="text-xs text-slate-500">
              Use at least 15 characters.
            </p>
          </div>
          {bootstrap.isError ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <p>We couldn&apos;t load the latest terms right now.</p>
              <button
                type="button"
                onClick={() => void bootstrap.refetch()}
                className="mt-2 min-h-11 font-semibold underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          ) : null}
          <Button
            type="submit"
            disabled={
              signUp.isPending || bootstrap.isLoading || !bootstrap.data
            }
            className="h-12 w-full rounded-xl bg-blue-600 font-semibold shadow-sm shadow-blue-600/20 hover:bg-blue-700"
          >
            {bootstrap.isLoading
              ? "Loading terms…"
              : signUp.isPending
                ? "Creating account…"
                : "Continue"}
          </Button>
          <p className="text-center text-xs leading-5 text-slate-500">
            By signing up, you agree to our{" "}
            <Link
              to="/terms"
              target="_blank"
              className="font-semibold text-slate-700"
            >
              Terms and Conditions
            </Link>{" "}
            and Privacy Policy.
          </p>
        </form>
      </section>
      {intent === "healthcare_professional" ? (
        <>
          <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            or continue with
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <GoogleSignInButton />
        </>
      ) : null}
      <Footer />
    </>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
  required = false,
  autoComplete,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  autoComplete?: string;
}) {
  const id = `signup-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      <Input
        id={id}
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 rounded-xl bg-slate-50 px-4"
      />
    </div>
  );
}

function Footer() {
  return (
    <p className="mt-7 text-sm text-slate-500">
      Already have an account?{" "}
      <Link to="/login" className="font-semibold text-blue-700">
        Sign in
      </Link>
    </p>
  );
}
