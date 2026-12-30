import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useForgotPassword } from "~/features/auth/hooks";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const forgot = useForgotPassword();
  const submitted = forgot.isSuccess;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    forgot.mutate(email.trim());
  }

  return (
    <>
      <h1 className="mt-8 text-2xl font-semibold">Reset your password</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Enter your email and we’ll send instructions if an account exists.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4 text-left">
        <label
          htmlFor="recovery-email"
          className="text-sm font-medium text-slate-800"
        >
          Email address
        </label>
        <Input
          id="recovery-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-12 rounded-xl bg-slate-50 px-4"
        />
        <Button
          type="submit"
          disabled={forgot.isPending}
          className="h-12 w-full rounded-xl bg-blue-600 font-semibold hover:bg-blue-700"
        >
          {forgot.isPending ? "Checking…" : "Continue"}
        </Button>
      </form>
      {submitted ? (
        <p role="status" className="mt-5 text-sm text-slate-600">
          If an account exists for that email, we’ve sent a reset link and code.
          Open the link to choose a new password.
        </p>
      ) : null}
      <p className="mt-6 text-sm text-slate-500">
        <Link to="/login" className="font-semibold text-blue-700">
          Back to login
        </Link>
      </p>
    </>
  );
}
