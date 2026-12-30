import { useState } from "react";
import { SettingsCard } from "~/components/settings/settings-card";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { Switch } from "~/components/ui/switch";
import {
  useNotificationSettings,
  useUpdateNotificationSettings,
} from "~/features/account/hooks";
import type { NotificationSettings } from "~/features/account/types";

const OPTIONS = [
  {
    key: "email",
    label: "Email notifications",
    description: "Bookings, payments and account updates by email.",
  },
  {
    key: "sms",
    label: "SMS alerts",
    description: "Urgent updates by text message.",
  },
  {
    key: "push",
    label: "Push notifications",
    description: "Alerts in your browser while you are signed in.",
  },
  {
    key: "reminders",
    label: "Appointment reminders",
    description: "A reminder before each consultation.",
  },
] as const;

export function NotificationsPanel() {
  const { data, isError } = useNotificationSettings();

  return (
    <SettingsCard
      title="Notifications & preferences"
      description="Choose how OHealth contacts you."
    >
      {isError ? (
        <p className="text-muted-foreground text-sm">
          We couldn&apos;t load your preferences.
        </p>
      ) : data ? (
        <PreferencesForm saved={data} />
      ) : (
        <Skeleton className="h-48 w-full" />
      )}
    </SettingsCard>
  );
}

function PreferencesForm({ saved }: { saved: NotificationSettings }) {
  const [values, setValues] = useState(saved);
  const { mutate: savePreferences, isPending } =
    useUpdateNotificationSettings();

  return (
    <>
      <ul className="divide-border divide-y">
        {OPTIONS.map(({ key, label, description }) => (
          <li key={key}>
            <label className="flex items-center justify-between gap-4 py-4 text-sm">
              <span>
                <span className="block font-medium">{label}</span>
                <span className="text-muted-foreground">{description}</span>
              </span>
              <Switch
                checked={values[key]}
                onCheckedChange={(enabled) =>
                  setValues((current) => ({ ...current, [key]: enabled }))
                }
              />
            </label>
          </li>
        ))}
      </ul>
      <Button
        className="mt-2 h-10 px-4"
        isLoading={isPending}
        onClick={() => savePreferences(values)}
      >
        Save Preferences
      </Button>
    </>
  );
}
