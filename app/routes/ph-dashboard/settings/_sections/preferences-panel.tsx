import { useState } from "react";
import { SettingsCard } from "~/components/settings/settings-card";
import { DataTable } from "~/components/shared/data-table";
import { Button } from "~/components/ui/button";
import { Switch } from "~/components/ui/switch";
import { useUpdatePharmacySettings } from "~/features/pharmacy/hooks";
import type { NotificationPreference } from "~/features/pharmacy/types";
import type { SettingsFormProps } from "../../_sections/pharmacy-forms";

const CHANNELS = [
  { key: "inApp", label: "In-app" },
  { key: "email", label: "Email" },
  { key: "sms", label: "SMS" },
] as const;

export function PreferencesPanel({ settings }: SettingsFormProps) {
  const [preferences, setPreferences] = useState(settings.preferences);
  const { mutate: updateSettings, isPending } = useUpdatePharmacySettings();

  const toggle = (
    group: string,
    channel: (typeof CHANNELS)[number]["key"],
    enabled: boolean
  ) =>
    setPreferences((current) =>
      current.map((item) =>
        item.group === group ? { ...item, [channel]: enabled } : item
      )
    );

  return (
    <SettingsCard
      title="Notification preferences"
      description="Choose how you hear about each kind of activity. System alerts always appear in the app."
    >
      <DataTable
        label="Notification preferences"
        rows={preferences}
        rowKey={(item) => item.group}
        columns={[
          {
            header: "Activity",
            cell: (item) => <span className="font-medium">{item.group}</span>,
          },
          ...CHANNELS.map(({ key, label }) => ({
            header: label,
            cell: (item: NotificationPreference) => (
              <Switch
                aria-label={`${item.group} by ${label}`}
                checked={item[key]}
                disabled={item.group === "System" && key === "inApp"}
                onCheckedChange={(enabled) => toggle(item.group, key, enabled)}
              />
            ),
          })),
        ]}
      />
      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          className="h-10 px-4"
          onClick={() =>
            setPreferences((current) =>
              current.map(({ group }) => ({
                group,
                inApp: true,
                email: true,
                sms: false,
              }))
            )
          }
        >
          Restore defaults
        </Button>
        <Button
          className="h-10 px-4"
          isLoading={isPending}
          onClick={() => updateSettings({ preferences })}
        >
          Save preferences
        </Button>
      </div>
    </SettingsCard>
  );
}
