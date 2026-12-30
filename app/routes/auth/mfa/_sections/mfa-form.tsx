import { useState } from "react";
import { Link } from "react-router";
import {
  AUTH_BUTTON_CLASS,
  AUTH_INPUT_CLASS,
} from "~/components/auth/auth-page";
import { BackToLogin } from "~/components/auth/back-to-login";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useMfaChallenge, useVerifyMfa } from "~/features/auth/hooks";
import { OtpInput } from "~/features/auth/otp-input";
import { isCodeRejected } from "~/lib/utils/error-handler";

const CODE_PATTERN = { totp: /^\d{6}$/, recovery: /^[A-Za-z0-9_-]{22}$/ };

export function MfaForm() {
  const challenge = useMfaChallenge();
  const verify = useVerifyMfa();
  const [method, setMethod] = useState<keyof typeof CODE_PATTERN>("totp");
  const [code, setCode] = useState("");
  const codeRejected = isCodeRejected(verify.error);
  const isTotp = method === "totp";

  if (!challenge)
    return (
      <>
        <h1 className="mt-8 text-2xl font-semibold">Session expired</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Log in again to continue with two-factor verification.
        </p>
        <Button asChild className={`mt-8 ${AUTH_BUTTON_CLASS}`}>
          <Link to="/login">Log in</Link>
        </Button>
      </>
    );

  return (
    <>
      <h1 className="mt-8 text-2xl font-semibold">Two-factor verification</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        {isTotp
          ? "Enter the 6-digit code from your authenticator app."
          : "Enter one of the recovery codes you saved when you turned on two-factor verification."}
      </p>
      <form
        className="mt-8 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          verify.mutate({ mfa_challenge_id: challenge.mfa_challenge_id, code });
        }}
      >
        {isTotp ? (
          <OtpInput
            value={code}
            onChange={setCode}
            invalid={codeRejected}
            aria-label="Authenticator code"
          />
        ) : (
          <Input
            aria-label="Recovery code"
            aria-invalid={codeRejected}
            autoComplete="off"
            maxLength={22}
            value={code}
            onChange={(event) => setCode(event.target.value.trim())}
            className={AUTH_INPUT_CLASS}
          />
        )}
        {verify.isError ? (
          <p role="alert" className="text-sm text-red-600">
            {codeRejected
              ? "That code could not be verified. Check it and try again."
              : "We couldn’t check your code right now. Please try again later."}
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={verify.isPending || !CODE_PATTERN[method].test(code)}
          className={AUTH_BUTTON_CLASS}
        >
          {verify.isPending ? "Verifying…" : "Continue"}
        </Button>
      </form>
      <button
        type="button"
        onClick={() => {
          setMethod(isTotp ? "recovery" : "totp");
          setCode("");
          verify.reset();
        }}
        className="mt-5 min-h-11 text-sm font-semibold text-blue-700"
      >
        {isTotp ? "Use a recovery code" : "Use your authenticator app"}
      </button>
      <div>
        <BackToLogin />
      </div>
    </>
  );
}
