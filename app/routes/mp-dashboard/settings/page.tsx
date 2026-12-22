import {
  Bell,
  MonitorSmartphone,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { SecurityPanel } from "~/components/settings/security-panel";
import { SessionsPanel } from "~/components/settings/sessions-panel";
import {
  SettingsLayout,
  type SettingsTab,
} from "~/components/settings/settings-layout";
import { DeletePanel } from "./_sections/delete-panel";
import { NotificationsPanel } from "./_sections/notifications-panel";
import { ProfilePanel } from "./_sections/profile-panel";

const TABS: SettingsTab[] = [
  {
    key: "profile",
    label: "Edit Profile",
    icon: User,
    panel: <ProfilePanel />,
  },
  {
    key: "security",
    label: "Security",
    icon: ShieldCheck,
    panel: <SecurityPanel />,
  },
  {
    key: "devices",
    label: "Devices",
    icon: MonitorSmartphone,
    panel: <SessionsPanel />,
  },
  {
    key: "notifications",
    label: "Notifications & Preferences",
    icon: Bell,
    panel: <NotificationsPanel />,
  },
  {
    key: "delete",
    label: "Delete Account",
    icon: Trash2,
    panel: <DeletePanel />,
  },
];

export default function ProfessionalSettingsPage() {
  return (
    <SettingsLayout
      title="Account Settings"
      description="Update and manage your account information."
      tabs={TABS}
    />
  );
}
