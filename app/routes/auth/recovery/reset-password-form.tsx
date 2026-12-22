import { useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router";
import * as Yup from "yup";
import { AUTH_BUTTON_CLASS } from "~/components/auth/auth-page";
import { BackToLogin } from "~/components/auth/back-to-login";
import { ResendCode } from "~/components/auth/resend-code";
import { FormField } from "~/components/onboarding/form-field";
import { Button } from "~/components/ui/button";
import { useResetPassword } from "~/features/auth/hooks";
import { OtpInput } from "~/features/auth/otp-input";
import { newPasswordFields } from "~/features/auth/schemas";
import { readFlowState } from "~/lib/auth/flow-state";

const passwordSchema = Yup.object(newPasswordFields);

export function ResetPasswordForm() {
  const [flow, setFlow] = useState(() => readFlowState("recovery"));
  const [step, setStep] = useState<"code" | "password">("code");
  const [code, setCode] = useState("");
  const reset = useResetPassword();
  const formik = useFormik({
    initialValues: { password: "", confirmPassword: "" },
    validationSchema: passwordSchema,
    onSubmit: ({ password }) => {
      if (!flow?.challengeId) return;
      reset.mutate(
        { challenge_id: flow.challengeId, code, password },
        {
          // The code is only checked with the new password, so let it be fixed.
          onError: () => {
            setCode("");
            setStep("code");
          },
        }
      );
    },
  });

  if (!flow?.challengeId)
    return (
      <>
        <h1 className="mt-8 text-2xl font-semibold">Reset link expired</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Request a new code to continue resetting your password.
        </p>
        <Button asChild className={`mt-8 ${AUTH_BUTTON_CLASS}`}>
          <Link to="/forgot-password">Request a new code</Link>
        </Button>
        <BackToLogin />
      </>
    );

  if (step === "code")
    return (
      <>
        <h1 className="mt-8 text-2xl font-semibold">Check your email</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          If an account exists for{" "}
          <strong className="break-all text-slate-900">{flow.email}</strong>,
          we&apos;ve sent a verification code.
        </p>
        <form
          className="mt-8 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (code.length === 6) setStep("password");
          }}
        >
          <OtpInput value={code} onChange={setCode} invalid={reset.isError} />
          {reset.isError ? (
            <p role="alert" className="text-sm text-red-600">
              Your password wasn&apos;t changed. Check the code and try again.
            </p>
          ) : null}
          <Button
            type="submit"
            disabled={code.length !== 6}
            className={AUTH_BUTTON_CLASS}
          >
            Continue
          </Button>
        </form>
        <ResendCode
          onResent={() => {
            setCode("");
            reset.reset();
            setFlow(readFlowState("recovery"));
          }}
        />
        <BackToLogin />
      </>
    );

  return (
    <>
      <h1 className="mt-8 text-2xl font-semibold">Create a new password</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Choose a password you haven&apos;t used before.
      </p>
      <form
        onSubmit={formik.handleSubmit}
        className="mt-8 space-y-4 text-left"
        noValidate
      >
        <FormField
          formik={formik}
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="Use at least 8 characters."
        />
        <FormField
          formik={formik}
          name="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
        />
        <Button
          type="submit"
          disabled={reset.isPending}
          className={AUTH_BUTTON_CLASS}
        >
          {reset.isPending ? "Saving…" : "Reset password"}
        </Button>
      </form>
      <BackToLogin />
    </>
  );
}
