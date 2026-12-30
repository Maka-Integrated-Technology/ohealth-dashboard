import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { SettingsCard } from "~/components/settings/settings-card";
import { Button } from "~/components/ui/button";
import {
  BasicInfoForm,
  type SettingsFormProps,
} from "../../_sections/pharmacy-forms";

export function DetailsPanel({ settings }: SettingsFormProps) {
  const [editing, setEditing] = useState(false);

  return (
    <SettingsCard
      title="Pharmacy details"
      description="Your registered business information."
      action={
        !editing && (
          <Button
            variant="outline"
            className="h-10 px-4"
            onClick={() => setEditing(true)}
          >
            Edit details
          </Button>
        )
      }
    >
      <p className="mb-5 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
        <BadgeCheck className="size-5 shrink-0" /> Your pharmacy is verified.
        Changes to registered details may need another review.
      </p>
      {editing ? (
        <BasicInfoForm settings={settings} onDone={() => setEditing(false)} />
      ) : (
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          {[
            ["Pharmacy name", settings.name],
            ["Registration number", settings.registrationNumber],
            ["License number", settings.licenseNumber],
            ["State", settings.region],
            ["Business address", settings.address],
            ["Description", settings.description],
          ].map(([label, value]) => (
            <div key={label} className="bg-muted/50 rounded-lg p-3">
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd className="mt-1 font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </SettingsCard>
  );
}
