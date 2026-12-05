import AuthBadge from "~/components/shared/auth-badge";
import { SignUpForm } from "./_sections/sign-up-form";
export default function SignUpPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-slate-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-xl text-center">
        <AuthBadge />
        <SignUpForm />
      </div>
    </main>
  );
}
