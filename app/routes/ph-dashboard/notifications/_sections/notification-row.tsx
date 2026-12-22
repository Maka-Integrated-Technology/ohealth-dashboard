import { formatDistanceToNow } from "date-fns";
import {
  Boxes,
  Check,
  FileText,
  RefreshCw,
  Settings2,
  ShoppingCart,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import type {
  NotificationCategory,
  PharmacyNotification,
} from "~/features/pharmacy/types";
import { cn } from "~/lib/utils/helpers";
import { StatusPill } from "../../_sections/_primitives";

const ICONS: Record<NotificationCategory, LucideIcon> = {
  prescriptions: FileText,
  orders: ShoppingCart,
  deliveries: Truck,
  refills: RefreshCw,
  inventory: Boxes,
  system: Settings2,
};

interface NotificationRowProps {
  item: PharmacyNotification;
  onRead: (id: string) => void;
}

export function NotificationRow({ item, onRead }: NotificationRowProps) {
  const Icon = ICONS[item.category];

  return (
    <li
      className={cn(
        "flex items-start gap-3 border-l-2 border-l-transparent p-4",
        !item.read && "border-l-primary bg-primary/5"
      )}
    >
      <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">{item.title}</h2>
          {!item.read && <span className="sr-only">Unread</span>}
          {item.priority && <StatusPill status={item.priority} />}
        </div>
        <p className="text-muted-foreground mt-0.5">{item.message}</p>
        <p className="text-muted-foreground mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="bg-muted rounded px-1.5 py-0.5">
            {item.reference}
          </span>
          {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
        </p>
      </div>
      {!item.read && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Mark "${item.title}" as read`}
          onClick={() => onRead(item.id)}
        >
          <Check />
        </Button>
      )}
    </li>
  );
}
