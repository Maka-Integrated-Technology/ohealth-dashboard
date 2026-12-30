import { AlertCircle, Trash2, Warehouse } from "lucide-react";
import { ConfirmDialog } from "~/components/shared/confirm-dialog";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import { useDeleteMedicine, useSaveMedicine } from "~/features/pharmacy/hooks";
import type { Medicine } from "~/features/pharmacy/types";
import { formatNaira } from "~/lib/utils/format";
import { StatusPill } from "../../_sections/_primitives";
import { MedicineForm } from "./medicine-form";

export type MedicineAction = {
  mode: "view" | "edit" | "delete";
  medicine: Medicine;
};

interface MedicineDialogsProps {
  action: MedicineAction | null;
  onChange: (action: MedicineAction | null) => void;
}

const DIALOG_CLASS =
  "max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-5 sm:max-w-xl";

export function MedicineDialogs({ action, onChange }: MedicineDialogsProps) {
  const { mutate: saveMedicine, isPending: isSaving } = useSaveMedicine();
  const { mutate: deleteMedicine, isPending: isDeleting } = useDeleteMedicine();
  if (!action) return null;

  const { mode, medicine } = action;
  const close = () => onChange(null);

  if (mode === "delete")
    return (
      <ConfirmDialog
        open
        onOpenChange={close}
        icon={Trash2}
        destructive
        title="Delete Medicine"
        description={`Delete ${medicine.name}? It will no longer be visible in your store or catalog.`}
        confirmLabel="Delete Medicine"
        isPending={isDeleting}
        onConfirm={() => deleteMedicine(medicine.id, { onSuccess: close })}
      />
    );

  return (
    <Dialog open onOpenChange={close}>
      <DialogContent className={DIALOG_CLASS}>
        <div className="pr-8">
          <DialogTitle className="text-lg font-semibold">
            {mode === "edit" ? "Edit Medicine" : medicine.name}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Update the pharmaceutical record details below."
              : medicine.genericName}
          </DialogDescription>
        </div>
        {mode === "edit" ? (
          <MedicineForm
            medicine={medicine}
            onSubmit={(values) =>
              saveMedicine({ id: medicine.id, values }, { onSuccess: close })
            }
          >
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="h-10 sm:flex-1"
                onClick={close}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-10 sm:flex-1"
                isLoading={isSaving}
              >
                Save
              </Button>
            </div>
          </MedicineForm>
        ) : (
          <MedicineDetails medicine={medicine} onChange={onChange} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function MedicineDetails({
  medicine,
  onChange,
}: {
  medicine: Medicine;
  onChange: MedicineDialogsProps["onChange"];
}) {
  const dosage = [
    ["Standard strength", medicine.strength],
    ["Recommended frequency", medicine.frequency],
    ["Administration route", medicine.route],
  ].filter(([, value]) => value);

  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-2">
        {[
          ["Unit price", formatNaira(medicine.price)],
          [
            "Availability",
            <StatusPill key="status" status={medicine.availability} />,
          ],
          ["Manufacturer", medicine.manufacturer],
          ["Dosage form", medicine.dosageForm],
          ["In stock", `${medicine.quantity} units`],
          [
            "Prescription",
            medicine.prescriptionRequired ? "Required" : "Over the counter",
          ],
        ].map(([label, value]) => (
          <div key={String(label)} className="bg-muted/50 rounded-lg p-3">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1 font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {medicine.description && (
        <div>
          <h3 className="font-semibold">Pharmaceutical Description</h3>
          <p className="text-muted-foreground mt-1">{medicine.description}</p>
        </div>
      )}

      <div className="border-border rounded-lg border p-3">
        <h3 className="font-semibold">Dosage & Administration</h3>
        <dl className="mt-2 space-y-1.5">
          {dosage.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {medicine.sideEffects && (
        <div className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border p-3">
          <h3 className="flex items-center gap-2 font-semibold">
            <AlertCircle className="size-4" /> Known Side Effects & Cautions
          </h3>
          <p className="mt-1">{medicine.sideEffects}</p>
        </div>
      )}

      {medicine.storage && (
        <p className="text-muted-foreground flex items-center gap-2 text-xs">
          <Warehouse className="size-4 shrink-0" /> Storage: {medicine.storage}
        </p>
      )}

      <div className="flex gap-3">
        <Button
          variant="destructive"
          className="h-10 flex-1"
          onClick={() => onChange({ mode: "delete", medicine })}
        >
          Delete
        </Button>
        <Button
          className="h-10 flex-1"
          onClick={() => onChange({ mode: "edit", medicine })}
        >
          Edit
        </Button>
      </div>
    </>
  );
}
