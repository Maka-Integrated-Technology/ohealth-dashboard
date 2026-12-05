import AuthBadge from "~/components/shared/auth-badge";
import { VerifyEmailForm } from "./_sections/verify-email-form";
export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-87.5 text-center">
        <AuthBadge />
        <VerifyEmailForm />
      </div>
    </div>
  );
}
