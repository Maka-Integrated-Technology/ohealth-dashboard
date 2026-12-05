// app/routes/mp-dashboard/verify-email/page.tsx
import { VerifyEmailForm } from "~/routes/auth/verify-email/_sections/verify-email-form";
import AuthBadge from "~/components/shared/auth-badge";

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-md py-16 text-center">
        <AuthBadge />
        <VerifyEmailForm />
      </div>
    </div>
  );
}
