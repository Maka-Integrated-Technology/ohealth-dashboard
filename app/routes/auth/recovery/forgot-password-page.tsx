import AuthBadge from "~/components/shared/auth-badge";
import { ForgotPasswordForm } from "./forgot-password-form";
export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-87.5 text-center">
        <AuthBadge />
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
