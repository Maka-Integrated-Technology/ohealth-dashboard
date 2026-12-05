import AuthBadge from "~/components/shared/auth-badge";
import { ResetPasswordForm } from "./reset-password-form";
export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-87.5 text-center">
        <AuthBadge />
        <ResetPasswordForm />
      </div>
    </div>
  );
}
