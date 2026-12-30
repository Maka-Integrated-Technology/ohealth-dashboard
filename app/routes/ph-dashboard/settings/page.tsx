import {
  Banknote,
  Bell,
  Building2,
  Clock,
  History,
  MapPin,
  MonitorSmartphone,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SecurityPanel } from "~/components/settings/security-panel";
import { SessionsPanel } from "~/components/settings/sessions-panel";
import { SettingsCard } from "~/components/settings/settings-card";
import { SettingsLayout } from "~/components/settings/settings-layout";
import { DataTable } from "~/components/shared/data-table";
import { usePharmacySettings } from "~/features/pharmacy/hooks";
import { formatDateTime } from "~/lib/utils/format";
import { Pill, StatusPill } from "../_sections/_primitives";
import { openingStatus } from "../_sections/hours";
import { ContactForm, HoursForm } from "../_sections/pharmacy-forms";
import { RequestLoading } from "../_sections/request-loading";
import { DetailsPanel } from "./_sections/details-panel";
import { PaymentsPanel } from "./_sections/payments-panel";
import { PreferencesPanel } from "./_sections/preferences-panel";
import { StaffPanel } from "./_sections/staff-panel";
import { ZonesPanel } from "./_sections/zones-panel";

export default function PharmacySettingsPage() {
  const { data, isError } = usePharmacySettings();
  if (!data) return <RequestLoading isError={isError} what="your settings" />;

  return (
    <SettingsLayout
      title="Pharmacy Profile & Settings"
      description="Manage your pharmacy profile, operations, team and account security."
      summary={
        <>
          <p className="truncate font-semibold">{data.name}</p>
          <p className="text-xs text-emerald-600">Verified partner</p>
        </>
      }
      tabs={[
        {
          key: "details",
          label: "Pharmacy Details",
          icon: Building2,
          panel: <DetailsPanel settings={data} />,
        },
        {
          key: "contact",
          label: "Contact Information",
          icon: Phone,
          panel: (
            <SettingsCard
              title="Contact information"
              description="How patients and OHealth reach you."
            >
              <ContactForm settings={data} />
            </SettingsCard>
          ),
        },
        {
          key: "hours",
          label: "Operating Hours",
          icon: Clock,
          panel: (
            <SettingsCard
              title="Operating hours"
              description="Patients can order for pickup during these hours."
              action={<Pill tone="green">{openingStatus(data.hours)}</Pill>}
            >
              <HoursForm settings={data} />
            </SettingsCard>
          ),
        },
        {
          key: "zones",
          label: "Delivery Zones",
          icon: MapPin,
          panel: <ZonesPanel settings={data} />,
        },
        {
          key: "payments",
          label: "Payment & Settlements",
          icon: Banknote,
          panel: <PaymentsPanel settings={data} />,
        },
        {
          key: "staff",
          label: "Staff Management",
          icon: Users,
          panel: <StaffPanel settings={data} />,
        },
        {
          key: "notifications",
          label: "Notification Preferences",
          icon: Bell,
          panel: <PreferencesPanel settings={data} />,
        },
        {
          key: "security",
          label: "Security",
          icon: ShieldCheck,
          panel: <SecurityPanel />,
        },
        {
          key: "logins",
          label: "Login History",
          icon: History,
          panel: (
            <SettingsCard
              title="Login history"
              description="Recent sign-ins to this pharmacy."
            >
              <DataTable
                label="Login history"
                rows={data.logins}
                rowKey={(event) => event.id}
                columns={[
                  {
                    header: "Date",
                    cell: (event) => formatDateTime(event.at),
                  },
                  { header: "Staff", cell: (event) => event.account },
                  { header: "Device", cell: (event) => event.device },
                  { header: "Location", cell: (event) => event.location },
                  {
                    header: "Result",
                    cell: (event) => <StatusPill status={event.result} />,
                  },
                  { header: "IP", cell: (event) => event.ip },
                ]}
              />
            </SettingsCard>
          ),
        },
        {
          key: "devices",
          label: "Device Management",
          icon: MonitorSmartphone,
          panel: <SessionsPanel />,
        },
      ]}
    />
  );
}
