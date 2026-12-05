import type { ReactNode } from "react";
import AuthBadge from "~/components/shared/auth-badge";

export function AuthShell({
  children,
  eyebrow,
}: {
  children: ReactNode;
  eyebrow?: string;
}) {
  return (
    <main className="min-h-screen bg-white px-4 py-10 text-slate-900 sm:flex sm:items-center sm:justify-center sm:py-16">
      <section className="mx-auto w-full max-w-[369px] text-center">
        <AuthBadge />
        {eyebrow ? (
          <p className="mt-8 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
            {eyebrow}
          </p>
        ) : null}
        {children}
      </section>
    </main>
  );
}
