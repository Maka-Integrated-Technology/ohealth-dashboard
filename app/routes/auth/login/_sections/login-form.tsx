// app/routes/auth/login/_sections/login-form.tsx
import { useState, type SyntheticEvent } from "react";
import { Link, useLocation } from "react-router";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { PasswordInput } from "~/components/shared/password-input";
import { useLogin } from "~/features/auth/hooks";
import { GoogleSignInButton } from "~/features/auth/google-sign-in-button";

const PILL_STYLE = { borderRadius: 9999 };

export function LoginForm() {
  const login = useLogin();
  const passwordReset = Boolean(useLocation().state?.reset);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    e.preventDefault();
    login.mutate({ email, password });
  }

  return (
    <>
      <h1 className="text-xl font-medium text-slate-800">Welcome back!</h1>

      {passwordReset ? (
        <p
          role="status"
          className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          Password changed. Log in with your new password.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-left">
        <Input
          type="email"
          required
          aria-label="Email address"
          autoComplete="email"
          placeholder="Enter your email address..."
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={PILL_STYLE}
          className="h-11 bg-gray-50 px-4 text-sm"
        />
        <PasswordInput
          required
          aria-label="Password"
          autoComplete="current-password"
          placeholder="Enter your password..."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={PILL_STYLE}
          className="h-11 bg-gray-50 px-4 text-sm"
        />

        <p className="text-right text-xs">
          <Link to="/forgot-password" className="font-semibold text-blue-600">
            Forgot password?
          </Link>
        </p>

        <Button
          type="submit"
          disabled={login.isPending}
          style={PILL_STYLE}
          className="h-11 w-full bg-blue-600 text-sm font-medium hover:bg-blue-700"
        >
          {login.isPending ? "Signing in…" : "Continue with Email"}
        </Button>
      </form>

      <div className="mt-3 flex justify-center">
        <GoogleSignInButton />
      </div>

      <p className="mt-4 text-center text-xs text-gray-500">
        Don&apos;t have an account yet?{" "}
        <Link to="/sign-up" className="font-semibold text-blue-600">
          Sign up
        </Link>
      </p>
    </>
  );
}
