import AuthBadge from "~/components/shared/auth-badge";
import { SignUpForm } from "./_sections/sign-up-form";
export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-87.5 text-center">
        <AuthBadge />
        <SignUpForm />
      </div>
    </div>
  );
}
