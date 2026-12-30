import { Link } from "react-router";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { cn } from "~/lib/utils/helpers";
import {
  NOTIFICATION_ITEMS,
  ACCENT_STYLES,
  type NotificationItem,
} from "~/lib/utils/notifications-data";

interface NotificationsDropdownProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  items?: NotificationItem[];
  viewAllTo?: string;
}

export function NotificationsDropdown({
  open,
  onOpenChange,
  trigger,
  items = NOTIFICATION_ITEMS,
  viewAllTo,
}: NotificationsDropdownProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={8}
        className="mt-5 w-96 max-w-[calc(100vw-1rem)] p-0"
      >
        <div className="border-border border-b px-4 py-3">
          <p className="text-center text-sm font-semibold tracking-wide">
            NOTIFICATIONS
          </p>
        </div>

        <div className="max-h-[min(24rem,60dvh)] overflow-y-auto">
          <div className="flex flex-col gap-2 p-3">
            {items.length === 0 && (
              <p className="text-muted-foreground p-6 text-center text-sm">
                No notifications yet.
              </p>
            )}
            {items.map((item) => {
              const styles = ACCENT_STYLES[item.accent];
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex gap-3 rounded-xl py-3 pr-3 pl-3",
                    styles.row
                  )}
                >
                  <div
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full",
                      styles.iconWrap
                    )}
                  >
                    <item.icon className="size-4" strokeWidth={2} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-foreground text-sm leading-snug">
                      {item.prefix}
                      <span className="font-semibold">{item.name}</span>
                      {item.rest}
                    </p>
                    <p className="text-muted-foreground text-xs">{item.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {viewAllTo && (
          <Link
            to={viewAllTo}
            onClick={() => onOpenChange(false)}
            className="border-border text-primary block border-t p-3 text-center text-sm font-medium hover:underline"
          >
            View all
          </Link>
        )}
      </PopoverContent>
    </Popover>
  );
}
