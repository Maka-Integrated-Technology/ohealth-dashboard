import { useState, type ReactNode } from "react";
import { Clock, LogOut } from "lucide-react";
import { Navigate } from "react-router";
import { AuthGate, WorkspaceLoading } from "~/components/auth/auth-gate";
import Logo from "~/components/shared/logo";
import { LogoutDialog } from "~/components/shared/logout-dialog";
import { Button } from "~/components/ui/button";
import type {
  AccountContext,
  OrganizationType,
} from "~/features/auth/account-context";
import { useMe } from "~/features/auth/hooks";
import {
  findMembership,
  ORG_BASE,
} from "~/features/auth/resolve-post-auth-route";
import {
  useOrganizationVerification,
  useRefreshAccess,
  useSubmitOrganizationDocuments,
} from "~/features/verification/hooks";
import { ORGANIZATION_DOCUMENTS } from "~/features/verification/types";
import { VerificationAttention } from "./verification-attention";

type Membership = AccountContext["memberships"][number];

/** Opens an organization dashboard only once the organization is approved. */
export function OrganizationGate({
  type,
  children,
}: {
  type: OrganizationType;
  children: ReactNode;
}) {
  return (
    <AuthGate base={ORG_BASE[type]}>
      <ApprovedOnly type={type}>{children}</ApprovedOnly>
    </AuthGate>
  );
}

function ApprovedOnly({
  type,
  children,
}: {
  type: OrganizationType;
  children: ReactNode;
}) {
  const me = useMe();
  const membership = me.data && findMembership(me.data.account_context, type);
  if (!membership) return <WorkspaceLoading />;
  if (membership.organization_verification_status === "approved")
    return children;
  if (membership.organization_verification_status === "pending")
    return <Navigate to="/onboarding" replace />;
  return <OrganizationStatus membership={membership} />;
}

export function OrganizationStatus({ membership }: { membership: Membership }) {
  const [logoutOpen, setLogoutOpen] = useState(false);
  const refresh = useRefreshAccess();
  const rejected = membership.organization_verification_status === "rejected";
  const canManage = membership.role !== "member";
  const verification = useOrganizationVerification(
    membership.organization_id,
    rejected && canManage
  );
  const submit = useSubmitOrganizationDocuments(membership.organization_id);

  return (
    <div className="bg-background min-h-screen">
      <header className="border-border bg-card flex h-16 items-center justify-between border-b px-4 sm:px-6">
        <Logo size="sm" variant="auto" />
        <Button variant="ghost" onClick={() => setLogoutOpen(true)}>
          <LogOut className="size-4" /> Log out
        </Button>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-14">
        <h1 className="text-foreground mb-6 text-2xl font-semibold break-words">
          {membership.organization_name}
        </h1>
        {rejected ? (
          <VerificationAttention
            reason={verification.data?.rejection_reason}
            documents={ORGANIZATION_DOCUMENTS[membership.organization_type]}
            isPending={submit.isPending || refresh.isPending}
            error={submit.error}
            onSubmit={(files) =>
              submit.mutate(files, { onSuccess: () => refresh.mutate() })
            }
          />
        ) : (
          <section className="border-border bg-card rounded-2xl border px-4 py-12 text-center sm:px-6">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
              <Clock className="size-6" />
            </span>
            <h2 className="text-foreground mt-5 text-xl font-semibold">
              Account under review
            </h2>
            <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm leading-6">
              Our team is reviewing your organization&apos;s information and
              will notify you once your account has been approved.
            </p>
            <Button
              variant="outline"
              className="mt-6 h-11 rounded-xl"
              disabled={refresh.isPending}
              onClick={() => refresh.mutate()}
            >
              {refresh.isPending ? "Checking…" : "Check status"}
            </Button>
          </section>
        )}
      </main>
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </div>
  );
}
