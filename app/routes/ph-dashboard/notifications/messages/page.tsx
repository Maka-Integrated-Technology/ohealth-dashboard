import { Link, useSearchParams } from "react-router";
import { ArrowRight } from "lucide-react";
import { SearchField } from "~/components/shared/list-filters";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useConversations } from "~/features/pharmacy/hooks";
import { formatDateTime, formatDay } from "~/lib/utils/format";
import { cn } from "~/lib/utils/helpers";
import {
  LoadFailed,
  PageContainer,
  PageHeader,
  Panel,
  StatusPill,
} from "../../_sections/_primitives";
import { ConversationThread } from "./_sections/conversation-thread";

export default function PharmacyMessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, isError } = useConversations();
  const selectedId = searchParams.get("chat");
  const search = searchParams.get("search") ?? "";
  const conversations =
    data?.filter((item) =>
      `${item.patient} ${item.reference}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) ?? [];
  const selected =
    data?.find((item) => item.id === selectedId) ?? conversations[0];

  function update(key: string, value: string) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );
  }

  return (
    <PageContainer>
      <PageHeader
        back={{ to: "/pharmacy/notifications", label: "Notifications" }}
        title="Patient communication"
        description="Resolve prescription, order and delivery questions in context."
      />

      {isError ? (
        <LoadFailed what="your conversations" />
      ) : !data ? (
        <Skeleton className="h-[520px] w-full" />
      ) : (
        <Panel className="divide-border grid divide-y lg:grid-cols-[260px_minmax(0,1fr)] lg:divide-x lg:divide-y-0 xl:grid-cols-[260px_minmax(0,1fr)_240px]">
          <div className={cn("min-w-0", selectedId && "hidden lg:block")}>
            <div className="p-4">
              <h2 className="mb-3 font-semibold">Conversations</h2>
              <SearchField
                value={search}
                placeholder="Search patient or record ID"
                onCommit={(value) => update("search", value)}
              />
            </div>
            <ul>
              {conversations.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={item.id === selected?.id}
                    onClick={() => update("chat", item.id)}
                    className={cn(
                      "hover:bg-muted/50 w-full space-y-1.5 border-l-2 border-l-transparent p-4 text-left text-sm",
                      item.id === selected?.id &&
                        "lg:border-l-primary lg:bg-primary/5"
                    )}
                  >
                    <span className="flex justify-between gap-2">
                      <span className="font-semibold">{item.patient}</span>
                      <span className="text-muted-foreground text-xs">
                        {formatDay(item.updatedAt)}
                      </span>
                    </span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {item.messages.at(-1)?.text}
                    </span>
                    <StatusPill status={item.status} />
                  </button>
                </li>
              ))}
              {conversations.length === 0 && (
                <li className="text-muted-foreground p-4 text-sm">
                  No conversations found.
                </li>
              )}
            </ul>
          </div>

          {selected && (
            <div className={cn("min-w-0", !selectedId && "hidden lg:block")}>
              <ConversationThread
                key={selected.id}
                conversation={selected}
                onBack={() => update("chat", "")}
              />
            </div>
          )}

          {selected && (
            <aside
              aria-label="Related details"
              className={cn(
                "space-y-4 p-4 text-sm lg:col-span-2 xl:col-span-1",
                !selectedId && "hidden lg:block"
              )}
            >
              <h2 className="font-semibold">Related details</h2>
              <dl className="space-y-3">
                <div>
                  <dt className="text-muted-foreground text-xs">Record</dt>
                  <dd className="font-medium">{selected.reference}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">
                    Last updated
                  </dt>
                  <dd className="font-medium">
                    {formatDateTime(selected.updatedAt)}
                  </dd>
                </div>
              </dl>
              {selected.referenceId && (
                <Button asChild className="h-10 w-full">
                  <Link
                    to={`/pharmacy/${selected.topic === "prescriptions" ? "prescriptions" : "orders"}/${selected.referenceId}`}
                  >
                    <ArrowRight /> Open{" "}
                    {selected.topic === "prescriptions"
                      ? "prescription"
                      : "order"}
                  </Link>
                </Button>
              )}
            </aside>
          )}
        </Panel>
      )}
    </PageContainer>
  );
}
