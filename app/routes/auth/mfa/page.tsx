import { AuthPage } from "~/components/auth/auth-page";
import { MfaForm } from "./_sections/mfa-form";

export default function MfaPage() {
  return (
    <AuthPage>
      <MfaForm />
    </AuthPage>
  );
}
