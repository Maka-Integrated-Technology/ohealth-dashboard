import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { readAuthFlow } from "~/lib/auth/flow-state";
import { BackToLogin } from "~/components/auth/back-to-login";
import { ResendCode } from "~/components/auth/resend-code";
import { useVerifyChallenge } from "~/features/auth/hooks";
import { OtpInput } from "~/features/auth/otp-input";

export function VerifyEmailForm() {
  const [flow, setFlow] = useState(() => readAuthFlow());
  const [code, setCode] = useState("");
  const verify = useVerifyChallenge();
  const isLogin = flow.challenge?.challenge_kind === "login";

  const email = flow.email ?? flow.challenge?.email;
  const digits = useMemo(() => code.replace(/\D/g, "").slice(0, 6), [code]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!flow.challenge?.challenge_id || digits.length !== 6) return;
    verify.mutate({ challenge_id: flow.challenge.challenge_id, code: digits });
  }

  if (!flow.challenge || !email) {
    return (
      <>
        <h1 className="mt-8 text-2xl font-semibold">Verification expired</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Start again to request a fresh verification code.
        </p>
        <Link
          to="/login"
          className="mt-8 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white"
        >
          Back to log in
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="mt-8 text-2xl font-semibold">Check your email</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        {isLogin
          ? "We’ve sent a log in code to"
          : "Enter the 6-digit code sent to"}{" "}
        <strong className="break-all text-slate-900">{email}</strong>.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4 text-left">
        <label
          htmlFor="verification-code"
          className="text-sm font-medium text-slate-800"
        >
          Verification code
        </label>
        <OtpInput value={digits} onChange={setCode} invalid={verify.isError} />
        {verify.isError ? (
          <p role="alert" className="text-sm text-red-600">
            That code could not be verified. Check it and try again.
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={verify.isPending || digits.length !== 6}
          className="h-12 w-full rounded-xl bg-blue-600 font-semibold hover:bg-blue-700"
        >
          {verify.isPending
            ? "Verifying…"
            : isLogin
              ? "Continue"
              : "Verify email"}
        </Button>
      </form>
      <ResendCode
        onResent={() => {
          setCode("");
          setFlow(readAuthFlow());
        }}
      />
      {isLogin ? (
        <BackToLogin />
      ) : (
        <p className="mt-4 text-sm text-slate-500">
          <Link to="/sign-up" className="font-semibold text-blue-700">
            Start over
          </Link>
        </p>
      )}
    </>
  );
}
