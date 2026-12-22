import type { ReactNode } from "react";
import AuthBadge from "~/components/shared/auth-badge";

export function AuthPage({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-87.5 text-center">
        <AuthBadge />
        {children}
      </div>
    </main>
  );
}

export const AUTH_BUTTON_CLASS =
  "h-12 w-full rounded-xl bg-blue-600 font-semibold text-white hover:bg-blue-700";
export const AUTH_INPUT_CLASS = "h-12 rounded-xl bg-slate-50 px-4";
