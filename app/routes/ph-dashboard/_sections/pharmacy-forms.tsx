import type { ReactNode } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { FormInput } from "~/components/shared/form-input";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";
import { useUpdatePharmacySettings } from "~/features/pharmacy/hooks";
import type { OperatingDay, PharmacySettings } from "~/features/pharmacy/types";

export interface SettingsFormProps {
  settings: PharmacySettings;
  onDone?: () => void;
}

export function FormActions({
  dirty,
  isPending,
  onCancel,
  saveLabel = "Save changes",
}: {
  dirty: boolean;
  isPending: boolean;
  onCancel: () => void;
  saveLabel?: ReactNode;
}) {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <Button
        type="button"
        variant="outline"
        className="h-10 px-4"
        onClick={onCancel}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        className="h-10 px-4"
        disabled={!dirty}
        isLoading={isPending}
      >
        {saveLabel}
      </Button>
    </div>
  );
}

const required = (label: string) =>
  Yup.string().trim().max(500).required(`${label} is required`);
const phone = Yup.string()
  .trim()
  .matches(/^\+?[0-9\s().-]{7,32}$/, "Enter a valid phone number")
  .required("Phone number is required");
const email = Yup.string()
  .trim()
  .email("Enter a valid email address")
  .required("Email is required");

const basicSchema = Yup.object({
  name: required("Pharmacy name"),
  address: required("Address"),
  region: required("State"),
  deliveryCoverage: required("Delivery area"),
  description: Yup.string().trim().max(500),
});

export function BasicInfoForm({ settings, onDone }: SettingsFormProps) {
  const { mutate: updateSettings, isPending } = useUpdatePharmacySettings();
  const { name, address, region, deliveryCoverage, description } = settings;
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { name, address, region, deliveryCoverage, description },
    validationSchema: basicSchema,
    onSubmit: (values) => updateSettings(values, { onSuccess: onDone }),
  });

  return (
    <form noValidate onSubmit={formik.handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput formik={formik} name="name" label="Pharmacy name" />
        <FormInput formik={formik} name="region" label="State" />
        <FormInput
          formik={formik}
          name="address"
          label="Business address"
          className="sm:col-span-2"
        />
        <FormInput
          formik={formik}
          name="deliveryCoverage"
          label="Delivery areas"
          className="sm:col-span-2"
        />
        <FormInput
          formik={formik}
          name="description"
          label="Business description"
          multiline
          className="sm:col-span-2"
        />
      </div>
      <FormActions
        dirty={formik.dirty}
        isPending={isPending}
        onCancel={() => {
          formik.resetForm();
          onDone?.();
        }}
      />
    </form>
  );
}

const contactSchema = Yup.object({
  businessEmail: email,
  businessPhone: phone,
  supportEmail: email,
  supportPhone: phone,
  website: Yup.string()
    .trim()
    .matches(
      /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/,
      "Enter a valid website"
    ),
});

export function ContactForm({ settings, onDone }: SettingsFormProps) {
  const { mutate: updateSettings, isPending } = useUpdatePharmacySettings();
  const { businessEmail, businessPhone, supportEmail, supportPhone, website } =
    settings;
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      businessEmail,
      businessPhone,
      supportEmail,
      supportPhone,
      website,
    },
    validationSchema: contactSchema,
    onSubmit: (values) => updateSettings(values, { onSuccess: onDone }),
  });

  return (
    <form noValidate onSubmit={formik.handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          formik={formik}
          name="businessEmail"
          label="Business email"
          type="email"
        />
        <FormInput
          formik={formik}
          name="businessPhone"
          label="Business phone"
          type="tel"
        />
        <FormInput
          formik={formik}
          name="supportEmail"
          label="Support email"
          type="email"
        />
        <FormInput
          formik={formik}
          name="supportPhone"
          label="Support phone"
          type="tel"
        />
        <FormInput
          formik={formik}
          name="website"
          label="Website"
          className="sm:col-span-2"
        />
      </div>
      <FormActions
        dirty={formik.dirty}
        isPending={isPending}
        onCancel={() => {
          formik.resetForm();
          onDone?.();
        }}
      />
    </form>
  );
}

const invalidDay = (day: OperatingDay) => day.open && day.from >= day.to;

export function HoursForm({ settings, onDone }: SettingsFormProps) {
  const { mutate: updateSettings, isPending } = useUpdatePharmacySettings();
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { hours: settings.hours },
    onSubmit: ({ hours }) => {
      if (!hours.some(invalidDay))
        updateSettings({ hours }, { onSuccess: onDone });
    },
  });
  const setDay = (index: number, change: Partial<OperatingDay>) =>
    void formik.setFieldValue(
      "hours",
      formik.values.hours.map((day, position) =>
        position === index ? { ...day, ...change } : day
      )
    );

  return (
    <form noValidate onSubmit={formik.handleSubmit} className="space-y-4">
      <ul className="divide-border divide-y">
        {formik.values.hours.map((day, index) => (
          <li
            key={day.day}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-sm"
          >
            <label className="flex w-36 items-center gap-3 font-medium">
              <Switch
                checked={day.open}
                onCheckedChange={(open) => setDay(index, { open })}
              />
              {day.day}
            </label>
            {day.open ? (
              <span className="flex items-center gap-2">
                {(["from", "to"] as const).map((edge) => (
                  <Input
                    key={edge}
                    type="time"
                    aria-label={`${day.day} ${edge === "from" ? "opening" : "closing"} time`}
                    aria-invalid={invalidDay(day)}
                    className="h-9 w-auto"
                    value={day[edge]}
                    onChange={(event) =>
                      setDay(index, { [edge]: event.target.value })
                    }
                  />
                ))}
              </span>
            ) : (
              <span className="text-muted-foreground">Closed</span>
            )}
            {invalidDay(day) && (
              <span role="alert" className="text-destructive w-full text-xs">
                Closing time must be after opening time.
              </span>
            )}
          </li>
        ))}
      </ul>
      <FormActions
        dirty={formik.dirty}
        isPending={isPending}
        onCancel={() => {
          formik.resetForm();
          onDone?.();
        }}
      />
    </form>
  );
}
