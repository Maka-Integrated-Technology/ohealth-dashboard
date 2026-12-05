import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";
import { useMe } from "~/features/auth/hooks";
import {
  resolvePostAuthRoute,
  ROLE_BASE,
} from "~/features/auth/resolve-post-auth-route";
export function RequireContext({ base }: { base: string }) {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useMe();
  useEffect(() => {
    if (isLoading) return;
    if (isError || !data) {
      void navigate("/login", { replace: true });
      return;
    }
    const target = resolvePostAuthRoute(data.account_context).path;
    if (!target.startsWith(base) && base !== ROLE_BASE.onboarding)
      void navigate(target, { replace: true });
  }, [base, data, isError, isLoading, navigate]);
  if (isLoading || !data)
    return (
      <main className="grid min-h-screen place-items-center">
        Loading your workspace…
      </main>
    );
  return <Outlet />;
}
