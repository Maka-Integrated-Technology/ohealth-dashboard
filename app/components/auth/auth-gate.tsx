import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useMe } from "~/features/auth/hooks";

export function AuthGate({ children }: { children: ReactNode }) {
  const location = useLocation();
  const me = useMe();

  if (me.isLoading) {
    return (
      <main className="grid min-h-screen place-items-center text-sm text-slate-500">
        Loading your workspace…
      </main>
    );
  }
  if (me.isError || !me.data)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  void location;
  return children;
}
