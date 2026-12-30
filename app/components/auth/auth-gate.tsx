import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useMe } from "~/features/auth/hooks";
import {
  canAccessBase,
  resolvePostAuthRoute,
} from "~/features/auth/resolve-post-auth-route";

export function WorkspaceLoading() {
  return (
    <main className="text-muted-foreground grid min-h-screen place-items-center text-sm">
      Loading your workspace…
    </main>
  );
}

/** Requires a session and, when `base` is set, a role that owns that area. */
export function AuthGate({
  base,
  children,
}: {
  base?: string;
  children: ReactNode;
}) {
  const location = useLocation();
  const me = useMe();

  if (me.isLoading) return <WorkspaceLoading />;
  if (!me.data)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  const context = me.data.account_context;
  if (base && !canAccessBase(context, base))
    return <Navigate to={resolvePostAuthRoute(context).path} replace />;
  return children;
}
