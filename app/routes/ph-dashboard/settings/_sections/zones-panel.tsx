import { useState } from "react";
import { useFormik } from "formik";
import { Clock, Plus, Trash2, TriangleAlert } from "lucide-react";
import * as Yup from "yup";
import { SettingsCard } from "~/components/settings/settings-card";
import { ConfirmDialog } from "~/components/shared/confirm-dialog";
import { FormInput } from "~/components/shared/form-input";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import { Switch } from "~/components/ui/switch";
import { useUpdatePharmacySettings } from "~/features/pharmacy/hooks";
import type { DeliveryZone } from "~/features/pharmacy/types";
import { formatNaira } from "~/lib/utils/format";
import {
  FormActions,
  type SettingsFormProps,
} from "../../_sections/pharmacy-forms";

const zoneSchema = Yup.object({
  name: Yup.string().trim().max(80).required("Zone name is required"),
  area: Yup.string().trim().max(200).required("Covered area is required"),
  fee: Yup.number()
    .typeError("Enter a valid fee")
    .min(0, "Fee cannot be negative")
    .required("Delivery fee is required"),
  window: Yup.string().trim().max(40).required("Delivery window is required"),
});

function AddZoneDialog({
  isPending,
  onAdd,
  onClose,
}: {
  isPending: boolean;
  onAdd: (zone: DeliveryZone) => void;
  onClose: () => void;
}) {
  const formik = useFormik({
    initialValues: { name: "", area: "", fee: "", window: "" },
    validationSchema: zoneSchema,
    onSubmit: (values) =>
      onAdd({
        ...values,
        id: crypto.randomUUID(),
        fee: Number(values.fee),
        active: true,
      }),
  });

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-md">
        <DialogTitle className="text-lg font-semibold">
          Add delivery zone
        </DialogTitle>
        <DialogDescription>
          Patients in this area can choose home delivery.
        </DialogDescription>
        <form noValidate onSubmit={formik.handleSubmit} className="space-y-4">
          <FormInput
            formik={formik}
            name="name"
            label="Zone name"
            placeholder="e.g. Lekki Core"
          />
          <FormInput
            formik={formik}
            name="area"
            label="Covered area"
            placeholder="e.g. Lekki Phase 1, Ikoyi"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              formik={formik}
              name="fee"
              label="Delivery fee (₦)"
              inputMode="decimal"
              placeholder="1500"
            />
            <FormInput
              formik={formik}
              name="window"
              label="Delivery window"
              placeholder="35–50 min"
            />
          </div>
          <FormActions
            dirty={formik.dirty}
            isPending={isPending}
            onCancel={onClose}
            saveLabel="Add zone"
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ZonesPanel({ settings }: SettingsFormProps) {
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<DeliveryZone | null>(null);
  const { mutate: updateSettings, isPending } = useUpdatePharmacySettings();
  const { zones } = settings;

  return (
    <SettingsCard
      title="Delivery zones"
      description="Set where you deliver, the fee and the expected time."
      action={
        <Button className="h-10 px-4" onClick={() => setAdding(true)}>
          <Plus /> Add zone
        </Button>
      }
    >
      <p className="mb-4 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <TriangleAlert className="size-4 shrink-0" /> Check active orders first.
        Turning a zone off stops new deliveries there.
      </p>
      <ul className="divide-border divide-y">
        {zones.map((zone) => (
          <li
            key={zone.id}
            className="flex flex-wrap items-center gap-3 py-3 text-sm"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium">{zone.name}</p>
              <p className="text-muted-foreground text-xs">{zone.area}</p>
              <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
                <span className="text-foreground font-medium">
                  {formatNaira(zone.fee)}
                </span>
                <Clock className="size-3.5" /> {zone.window}
              </p>
            </div>
            <Switch
              aria-label={`${zone.name} active`}
              checked={zone.active}
              disabled={isPending}
              onCheckedChange={(active) =>
                updateSettings({
                  zones: zones.map((item) =>
                    item.id === zone.id ? { ...item, active } : item
                  ),
                })
              }
            />
            <Button
              variant="destructive"
              size="icon"
              aria-label={`Remove ${zone.name}`}
              onClick={() => setRemoving(zone)}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
        {zones.length === 0 && (
          <li className="text-muted-foreground py-6 text-center text-sm">
            Add a zone to start offering delivery.
          </li>
        )}
      </ul>

      {adding && (
        <AddZoneDialog
          isPending={isPending}
          onClose={() => setAdding(false)}
          onAdd={(zone) =>
            updateSettings(
              { zones: [...zones, zone] },
              { onSuccess: () => setAdding(false) }
            )
          }
        />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={() => setRemoving(null)}
        icon={Trash2}
        destructive
        title="Remove delivery zone"
        description={`Patients in ${removing?.name} will no longer be able to choose delivery.`}
        confirmLabel="Remove zone"
        isPending={isPending}
        onConfirm={() =>
          updateSettings(
            { zones: zones.filter((zone) => zone.id !== removing?.id) },
            { onSuccess: () => setRemoving(null) }
          )
        }
      />
    </SettingsCard>
  );
}
