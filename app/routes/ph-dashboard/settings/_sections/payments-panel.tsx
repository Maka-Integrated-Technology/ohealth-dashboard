import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { SettingsCard } from "~/components/settings/settings-card";
import { FormInput } from "~/components/shared/form-input";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import { useUpdatePharmacySettings } from "~/features/pharmacy/hooks";
import { formatDay, formatNaira } from "~/lib/utils/format";
import {
  FormActions,
  type SettingsFormProps,
} from "../../_sections/pharmacy-forms";

const schema = Yup.object({
  bank: Yup.string().trim().max(80).required("Bank name is required"),
  accountName: Yup.string()
    .trim()
    .max(120)
    .required("Account name is required"),
  accountNumber: Yup.string()
    .matches(/^\d{10}$/, "Enter the 10-digit account number")
    .required("Account number is required"),
});

function AccountDialog({
  settings,
  onDone,
}: SettingsFormProps & { onDone: () => void }) {
  const { settlement } = settings;
  const { mutate: updateSettings, isPending } = useUpdatePharmacySettings();
  const formik = useFormik({
    initialValues: {
      bank: settlement.bank,
      accountName: settlement.accountName,
      accountNumber: "",
    },
    validationSchema: schema,
    onSubmit: ({ bank, accountName, accountNumber }) =>
      updateSettings(
        {
          settlement: {
            ...settlement,
            bank,
            accountName,
            accountLast4: accountNumber.slice(-4),
          },
        },
        { onSuccess: onDone }
      ),
  });

  return (
    <Dialog open onOpenChange={onDone}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-md">
        <DialogTitle className="text-lg font-semibold">
          Edit settlement account
        </DialogTitle>
        <DialogDescription>
          Future settlements will be paid into this account.
        </DialogDescription>
        <form noValidate onSubmit={formik.handleSubmit} className="space-y-4">
          <FormInput formik={formik} name="bank" label="Bank" />
          <FormInput formik={formik} name="accountName" label="Account name" />
          <FormInput
            formik={formik}
            name="accountNumber"
            label="Account number"
            inputMode="numeric"
            autoComplete="off"
          />
          <FormActions
            dirty={formik.dirty}
            isPending={isPending}
            onCancel={onDone}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PaymentsPanel({ settings }: SettingsFormProps) {
  const [editing, setEditing] = useState(false);
  const { settlement } = settings;

  return (
    <SettingsCard
      title="Payment & settlements"
      description="Where your sales income is paid."
      action={
        <Button
          variant="outline"
          className="h-10 px-4"
          onClick={() => setEditing(true)}
        >
          Edit account
        </Button>
      }
    >
      <div className="bg-primary text-primary-foreground max-w-sm rounded-xl p-5">
        <p className="text-sm opacity-80">Settlement account</p>
        <p className="mt-4 text-xl font-semibold tracking-widest">
          •••• •• {settlement.accountLast4}
        </p>
        <p className="mt-4 font-medium">{settlement.accountName}</p>
        <p className="text-sm opacity-80">{settlement.bank}</p>
      </div>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div className="bg-muted/50 rounded-lg p-3">
          <dt className="text-muted-foreground text-xs">Settlement schedule</dt>
          <dd className="mt-1 font-medium">{settlement.schedule}</dd>
        </div>
        <div className="bg-muted/50 rounded-lg p-3">
          <dt className="text-muted-foreground text-xs">Last settlement</dt>
          <dd className="mt-1 font-medium">
            {formatNaira(settlement.lastAmount)} •{" "}
            {formatDay(settlement.lastDate)}
          </dd>
        </div>
      </dl>
      {editing && (
        <AccountDialog settings={settings} onDone={() => setEditing(false)} />
      )}
    </SettingsCard>
  );
}
