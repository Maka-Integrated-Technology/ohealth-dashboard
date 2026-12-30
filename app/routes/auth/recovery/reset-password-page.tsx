import { AuthPage } from "~/components/auth/auth-page";
import { ResetPasswordForm } from "./reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthPage>
      <meta name="referrer" content="no-referrer" />
      <ResetPasswordForm />
    </AuthPage>
  );
}
