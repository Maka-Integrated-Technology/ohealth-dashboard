import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { PasswordInput } from "~/components/shared/password-input";
import { readAuthFlow } from "~/lib/auth/flow-state";
import { useResetPassword } from "~/features/auth/hooks";

export function ResetPasswordForm() {
  const flow = readAuthFlow();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const reset = useResetPassword();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!flow.challenge?.challenge_id) return;
    reset.mutate({ challenge_id: flow.challenge.challenge_id, code, password });
  }

  return (
    <>
      <h1 className="mt-8 text-2xl font-semibold">Choose a new password</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Use the 6-digit code sent to {flow.email ?? "your email"}.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4 text-left">
        <label
          htmlFor="reset-code"
          className="text-sm font-medium text-slate-800"
        >
          Recovery code
        </label>
        <Input
          id="reset-code"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="h-12 rounded-xl text-center tracking-[0.35em]"
        />
        <label
          htmlFor="reset-password"
          className="text-sm font-medium text-slate-800"
        >
          New password
        </label>
        <PasswordInput
          id="reset-password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-12 rounded-xl bg-slate-50 px-4"
        />
        <Button
          type="submit"
          disabled={reset.isPending || !flow.challenge}
          className="h-12 w-full rounded-xl bg-blue-600 font-semibold hover:bg-blue-700"
        >
          {reset.isPending ? "Saving…" : "Reset password"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-slate-500">
        <Link to="/login" className="font-semibold text-blue-700">
          Back to login
        </Link>
      </p>
    </>
  );
}
