import { useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router";

import { UserMenu } from "~/components/shared/user-menu";
import { formatDistanceToNow } from "date-fns";
import { usePharmacyNotifications } from "~/features/pharmacy/hooks";
import { useMe } from "~/features/auth/hooks";
import { NotificationsDropdown } from "~/components/shared/notifications-dropdown";

export function PharmacyNavbarActions() {
  const navigate = useNavigate();
  const account = useMe().data?.account_context.account;
  const names = [account?.first_name, account?.last_name].filter(Boolean);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const { data: notifications = [] } = usePharmacyNotifications();
  const unread = notifications.some((item) => !item.read);

  return (
    <div className="flex items-center gap-3">
      <NotificationsDropdown
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
        viewAllTo="/pharmacy/notifications"
        items={notifications.slice(0, 5).map((item, index) => ({
          id: index,
          prefix: "",
          name: item.title,
          rest: ` — ${item.message}`,
          time: formatDistanceToNow(new Date(item.createdAt), {
            addSuffix: true,
          }),
          icon: Bell,
          accent:
            item.priority === "urgent"
              ? "alert"
              : item.priority === "high"
                ? "warning"
                : "info",
        }))}
        trigger={
          <button
            type="button"
            aria-label="Open notifications"
            className="text-muted-foreground hover:bg-accent relative rounded-full p-2 transition-colors"
          >
            <Bell className="size-4" />

            {unread && (
              <span className="border-background absolute top-2 right-2 size-2 rounded-full border-2 bg-red-500" />
            )}
          </button>
        }
      />

      <UserMenu
        name={names.join(" ") || "Pharmacy"}
        role="Pharmacy"
        initials={names.map((name) => name?.charAt(0)).join("") || "PH"}
        verified={true}
        avatarVariant="profile-icon"
        onViewProfile={() => void navigate("/pharmacy/profile")}
      />
    </div>
  );
}
