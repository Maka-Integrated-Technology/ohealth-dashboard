import AuthBadge from "~/components/shared/auth-badge";
import { Button } from "~/components/ui/button";
import { useLogout } from "~/features/auth/hooks";
export default function NoAccessPage() {
  const logout = useLogout();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <AuthBadge />
        <h1 className="text-2xl font-semibold">No access yet</h1>
        <p className="mt-4 text-slate-600">
          Your account is signed in but does not have an active role on this
          portal yet. Contact{" "}
          <a className="text-blue-600" href="mailto:support@ohealthltd.com">
            support@ohealthltd.com
          </a>
          .
        </p>
        <Button
          className="mt-8 w-full"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          {logout.isPending ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </div>
  );
}
