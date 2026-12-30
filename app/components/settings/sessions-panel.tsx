import { MonitorSmartphone } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useRevokeSessions, useSessions } from "~/features/account/hooks";
import { useMe } from "~/features/auth/hooks";
import { formatDateTime } from "~/lib/utils/format";
import { SettingsCard } from "./settings-card";

export function SessionsPanel() {
  const currentId = useMe().data?.account_context.session.id;
  const { data: sessions, isError } = useSessions();
  const { mutate: revoke, isPending, variables } = useRevokeSessions();
  const others = sessions?.filter((item) => item.session_id !== currentId);

  return (
    <SettingsCard
      title="Device management"
      description="Places where your account is signed in."
      action={
        currentId && others && others.length > 0 ? (
          <Button
            variant="outline"
            className="h-10 px-4"
            disabled={isPending}
            onClick={() => revoke(others.map((item) => item.session_id))}
          >
            Sign out other devices
          </Button>
        ) : undefined
      }
    >
      {isError ? (
        <p className="text-muted-foreground text-sm">
          We couldn&apos;t load your sessions.
        </p>
      ) : !sessions ? (
        <Skeleton className="h-32 w-full" />
      ) : (
        <ul className="divide-border divide-y">
          {sessions.map((session) => {
            const isCurrent = session.session_id === currentId;
            return (
              <li
                key={session.session_id}
                className="flex flex-wrap items-center gap-3 py-3 text-sm"
              >
                <MonitorSmartphone className="text-muted-foreground size-5" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {isCurrent ? "This device" : "Signed-in device"}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Last used{" "}
                    {formatDateTime(session.last_used_at ?? session.created_at)}{" "}
                    • Signed in {formatDateTime(session.created_at)}
                  </p>
                </div>
                {!isCurrent && (
                  <Button
                    variant="outline"
                    size="sm"
                    isLoading={
                      isPending && variables?.includes(session.session_id)
                    }
                    onClick={() => revoke([session.session_id])}
                  >
                    Sign out
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SettingsCard>
  );
}
