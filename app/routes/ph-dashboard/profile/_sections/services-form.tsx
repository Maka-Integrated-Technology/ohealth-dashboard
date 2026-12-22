import { useState } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import { useUpdatePharmacySettings } from "~/features/pharmacy/hooks";
import {
  FormActions,
  type SettingsFormProps,
} from "../../_sections/pharmacy-forms";

const SERVICES = [
  "Prescription Dispensing",
  "Over-the-Counter Medicines",
  "Medication Counselling",
  "Health Consultations",
  "Prescription Refill Services",
  "Pickup Services",
  "Home Medicine Delivery",
];

export function ServicesForm({ settings, onDone }: SettingsFormProps) {
  const [selected, setSelected] = useState(settings.services);
  const { mutate: updateSettings, isPending } = useUpdatePharmacySettings();
  const changed =
    selected.length !== settings.services.length ||
    selected.some((service) => !settings.services.includes(service));

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        updateSettings({ services: selected }, { onSuccess: onDone });
      }}
    >
      <ul className="space-y-3">
        {SERVICES.map((service) => (
          <li key={service}>
            <label className="flex items-center gap-3 text-sm">
              <Checkbox
                checked={selected.includes(service)}
                onCheckedChange={(checked) =>
                  setSelected((current) =>
                    SERVICES.filter((item) =>
                      item === service
                        ? checked === true
                        : current.includes(item)
                    )
                  )
                }
              />
              {service}
            </label>
          </li>
        ))}
      </ul>
      <FormActions
        dirty={changed && selected.length > 0}
        isPending={isPending}
        onCancel={() => onDone?.()}
      />
    </form>
  );
}
