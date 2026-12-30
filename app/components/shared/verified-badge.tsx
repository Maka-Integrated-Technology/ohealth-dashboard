import { Clock, X } from "lucide-react";
import { CheckIcon } from "~/components/ui/icons/check-icon";
import type { ProfessionalVerificationStatus } from "~/features/auth/account-context";
import { cn } from "~/lib/utils/helpers";

const BADGES = {
  verified: {
    label: "Verified Account",
    icon: CheckIcon,
    className: "border-green-200 bg-green-50 text-green-700",
  },
  pending: {
    label: "Account under review",
    icon: Clock,
    className: "border-orange-200 bg-orange-50 text-orange-700",
  },
  rejected: {
    label: "Account not approved",
    icon: X,
    className: "border-destructive/20 bg-destructive/10 text-destructive",
  },
};

export function VerifiedBadge({
  status,
}: {
  status: ProfessionalVerificationStatus;
}) {
  const badge = BADGES[status];
  return (
    <span
      className={cn(
        "flex w-fit items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
        badge.className
      )}
    >
      <badge.icon className="size-3.5" />
      {badge.label}
    </span>
  );
}
