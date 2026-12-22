import { useState } from "react";
import {
  LayoutGrid,
  Users,
  Calendar,
  Wallet,
  CalendarClock,
  Settings,
  Bell,
} from "lucide-react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";
import AppShell from "~/components/shared/app-shell";
import { UserMenu } from "~/components/shared/user-menu";
import { NotificationsDropdown } from "~/components/shared/notifications-dropdown";
import { useMe } from "~/features/auth/hooks";
import { ROLE_BASE } from "~/features/auth/resolve-post-auth-route";
import { useProfessionalVerification } from "~/features/verification/hooks";
import { AuthGate, WorkspaceLoading } from "~/components/auth/auth-gate";

const MP_SIDEBAR_ITEMS = [
  { label: "Dashboard", href: "/pro", icon: LayoutGrid },
  { label: "Patients", href: "/pro/patients", icon: Users },
  { label: "Appointments", href: "/pro/appointments", icon: Calendar },
  { label: "Earnings", href: "/pro/earnings", icon: Wallet },
  { label: "Availability", href: "/pro/availability", icon: CalendarClock },
  { label: "Settings", href: "/pro/settings", icon: Settings },
];

function getDisplayName(
  user?: { first_name?: string | null; last_name?: string | null } | null
) {
  const name = [user?.first_name, user?.last_name]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  return name || "Healthcare Professional";
}

function getInitials(displayName: string) {
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return initials || "HP";
}

export default function MpDashboardLayout() {
  return (
    <AuthGate base={ROLE_BASE.professional}>
      <ProfessionalWorkspace />
    </AuthGate>
  );
}

function ProfessionalWorkspace() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const context = useMe().data?.account_context;
  const status = context?.professional?.verification_status;
  const verified = status === "verified";
  const verification = useProfessionalVerification(status === "pending");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  if (!verified) {
    if (verification.isLoading) return <WorkspaceLoading />;
    if (!status || verification.data?.documents_complete === false)
      return <Navigate to={ROLE_BASE.onboarding} replace />;
    if (pathname !== ROLE_BASE.professional)
      return <Navigate to={ROLE_BASE.professional} replace />;
  }

  if (pathname.includes("/consult")) return <Outlet />;

  const displayName = getDisplayName(context?.account);

  const rightSlotUI = (
    <div className="flex items-center gap-2 sm:gap-4">
      <NotificationsDropdown
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
        trigger={
          <button
            type="button"
            aria-label="Open notifications"
            className="text-muted-foreground hover:bg-accent relative rounded-full p-2 transition-colors"
          >
            <Bell className="size-5" />
            <span className="border-background absolute top-2 right-2 size-2 rounded-full border-2 bg-red-500"></span>
          </button>
        }
      />

      <UserMenu
        name={displayName}
        role="Healthcare Professional"
        initials={getInitials(displayName)}
        verified={verified}
        onViewProfile={
          verified ? () => void navigate("/pro/settings") : undefined
        }
      />
    </div>
  );

  return (
    <AppShell
      portal={
        pathname.startsWith("/pro/appointments") ? undefined : "Dashboard"
      }
      sidebarItems={MP_SIDEBAR_ITEMS.map((item) => ({
        ...item,
        disabled: !verified && item.href !== ROLE_BASE.professional,
      }))}
      rightSlot={rightSlotUI}
    />
  );
}
