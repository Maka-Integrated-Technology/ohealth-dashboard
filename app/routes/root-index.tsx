import { useEffect } from "react";
import { useNavigate } from "react-router";
import { authApi } from "~/features/auth/api";
import { resolvePostAuthRoute } from "~/features/auth/resolve-post-auth-route";
export default function RootIndex() {
  const navigate = useNavigate();
  useEffect(() => {
    let cancelled = false;
    void authApi
      .me()
      .then((me) => {
        if (!cancelled)
          void navigate(resolvePostAuthRoute(me.account_context).path, {
            replace: true,
          });
      })
      .catch(() => {
        if (!cancelled) void navigate("/login", { replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);
  return (
    <main className="grid min-h-screen place-items-center text-sm text-slate-500">
      Loading your workspace…
    </main>
  );
}
