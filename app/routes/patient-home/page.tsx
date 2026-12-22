import { useState } from "react";
import { AuthGate } from "~/components/auth/auth-gate";
import { AuthShell } from "~/components/auth/auth-shell";
import { LogoutDialog } from "~/components/shared/logout-dialog";
import { Button } from "~/components/ui/button";
import { useMe } from "~/features/auth/hooks";
import { ROLE_BASE } from "~/features/auth/resolve-post-auth-route";

export default function PatientHomeRoute() {
  return (
    <AuthGate base={ROLE_BASE.patient}>
      <PatientHome />
    </AuthGate>
  );
}

function PatientHome() {
  const me = useMe();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const name = me.data?.account_context.account.first_name || "there";
  return (
    <AuthShell eyebrow="Patient home">
      <h1 className="mt-8 text-2xl font-semibold break-words">
        Welcome, {name}
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Your account is ready. Your patient dashboard will appear here.
      </p>
      <Button
        variant="outline"
        className="mt-8 h-12 w-full rounded-xl"
        onClick={() => setLogoutOpen(true)}
      >
        Log out
      </Button>
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </AuthShell>
  );
}
