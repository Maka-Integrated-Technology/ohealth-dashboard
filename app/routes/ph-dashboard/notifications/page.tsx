import { isToday } from "date-fns";
import { CheckCheck, Clock, Mail, MessageSquare, Send } from "lucide-react";
import { Link } from "react-router";
import { FilterSelect, SearchField } from "~/components/shared/list-filters";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import {
  useConversations,
  useMarkNotificationsRead,
  usePharmacyNotifications,
} from "~/features/pharmacy/hooks";
import { useListParams } from "~/hooks/use-list-params";
import { cn } from "~/lib/utils/helpers";
import {
  LoadFailed,
  PageContainer,
  PageHeader,
  Panel,
  StatCards,
} from "../_sections/_primitives";
import { NotificationRow } from "./_sections/notification-row";

const CATEGORIES = [
  { value: "", label: "All" },
  { value: "prescriptions", label: "Prescriptions" },
  { value: "orders", label: "Orders & Payments" },
  { value: "deliveries", label: "Deliveries" },
  { value: "refills", label: "Refills" },
  { value: "inventory", label: "Inventory" },
  { value: "system", label: "System" },
];

export default function PharmacyNotificationsPage() {
  const { search, status, type, setParam } = useListParams();
  const { data, isError } = usePharmacyNotifications();
  const { data: conversations = [] } = useConversations();
  const { mutate: markRead, isPending } = useMarkNotificationsRead();

  const unread = data?.filter((item) => !item.read) ?? [];
  const unreadChats = conversations.filter((item) => item.unread).length;
  const visible = data?.filter(
    (item) =>
      (!type || item.category === type) &&
      (!status || item.read === (status === "read")) &&
      `${item.title} ${item.message} ${item.reference}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <PageContainer>
      <PageHeader
        title="Notifications"
        description="Stay on top of prescriptions, orders, deliveries and pharmacy activity."
      >
        <Button
          className="h-10 px-4"
          disabled={unread.length === 0}
          isLoading={isPending}
          onClick={() => markRead(unread.map((item) => item.id))}
        >
          <CheckCheck /> Mark all as read
        </Button>
      </PageHeader>

      <StatCards
        label="Notification summary"
        isLoading={!data}
        stats={[
          {
            label: "Unread notifications",
            value: String(unread.length),
            icon: Mail,
          },
          {
            label: "Received today",
            value: String(
              data?.filter((item) => isToday(new Date(item.createdAt))).length
            ),
            icon: Clock,
          },
          {
            label: "Unread conversations",
            value: String(unreadChats),
            icon: Send,
          },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full gap-1 overflow-x-auto">
          {CATEGORIES.map((category) => (
            <button
              key={category.label}
              type="button"
              aria-pressed={type === category.value}
              onClick={() => setParam("type", category.value)}
              className={cn(
                "shrink-0 rounded-lg px-3 py-2 text-sm font-medium",
                type === category.value
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {category.label}
            </button>
          ))}
        </div>
        <Link
          to="/pharmacy/notifications/messages"
          className="text-primary flex items-center gap-2 text-sm font-medium hover:underline"
        >
          <MessageSquare className="size-4" /> Patient messages ({unreadChats})
        </Link>
      </div>

      {isError ? (
        <LoadFailed what="your notifications" />
      ) : (
        <Panel>
          <div className="border-border grid gap-3 border-b p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <SearchField
              value={search}
              placeholder="Search notifications"
              onCommit={(value) => setParam("search", value)}
            />
            <FilterSelect
              label="Read and unread"
              value={status}
              options={[
                { value: "unread", label: "Unread" },
                { value: "read", label: "Read" },
              ]}
              onChange={(value) => setParam("status", value)}
            />
          </div>
          {visible ? (
            <ul className="divide-border divide-y">
              {visible.map((item) => (
                <NotificationRow
                  key={item.id}
                  item={item}
                  onRead={(id) => markRead([id])}
                />
              ))}
              {visible.length === 0 && (
                <li className="text-muted-foreground p-10 text-center text-sm">
                  No notifications here.
                </li>
              )}
            </ul>
          ) : (
            <Skeleton className="m-4 h-64" />
          )}
        </Panel>
      )}
    </PageContainer>
  );
}
