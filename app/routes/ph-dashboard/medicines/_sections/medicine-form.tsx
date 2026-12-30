import type { ReactNode } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { FormInput } from "~/components/shared/form-input";
import type { Medicine, MedicineInput } from "~/features/pharmacy/types";
import { cn } from "~/lib/utils/helpers";

const schema = Yup.object({
  name: Yup.string().trim().max(120).required("Medicine name is required"),
  genericName: Yup.string()
    .trim()
    .max(120)
    .required("Generic name is required"),
  manufacturer: Yup.string()
    .trim()
    .max(120)
    .required("Manufacturer is required"),
  dosageForm: Yup.string().trim().max(80).required("Dosage form is required"),
  strength: Yup.string().trim().max(40).required("Strength is required"),
  price: Yup.number()
    .typeError("Enter a valid price")
    .moreThan(0, "Price must be more than zero")
    .required("Price is required"),
  quantity: Yup.number()
    .typeError("Enter a whole number")
    .integer("Enter a whole number")
    .min(0, "Quantity cannot be negative")
    .required("Quantity is required"),
  prescriptionRequired: Yup.string().required(
    "Say whether a prescription is required"
  ),
  description: Yup.string().trim().max(1000),
  sideEffects: Yup.string().trim().max(1000),
});

function toValues(medicine?: Medicine) {
  return {
    name: medicine?.name ?? "",
    genericName: medicine?.genericName ?? "",
    manufacturer: medicine?.manufacturer ?? "",
    dosageForm: medicine?.dosageForm ?? "",
    strength: medicine?.strength ?? "",
    price: medicine ? String(medicine.price) : "",
    quantity: medicine ? String(medicine.quantity) : "",
    prescriptionRequired: medicine
      ? medicine.prescriptionRequired
        ? "yes"
        : "no"
      : "",
    description: medicine?.description ?? "",
    sideEffects: medicine?.sideEffects ?? "",
  };
}

interface MedicineFormProps {
  medicine?: Medicine;
  wide?: boolean;
  onSubmit: (values: MedicineInput) => void;
  children: ReactNode;
}

export function MedicineForm({
  medicine,
  wide = false,
  onSubmit,
  children,
}: MedicineFormProps) {
  const formik = useFormik({
    initialValues: toValues(medicine),
    validationSchema: schema,
    onSubmit: (values) =>
      onSubmit({
        ...values,
        price: Number(values.price),
        quantity: Number(values.quantity),
        prescriptionRequired: values.prescriptionRequired === "yes",
      }),
  });
  const requirementError =
    formik.touched.prescriptionRequired && formik.errors.prescriptionRequired;
  const card = wide && "border-border bg-card rounded-xl border p-4 sm:p-5";

  return (
    <form noValidate onSubmit={formik.handleSubmit} className="space-y-5">
      <div
        className={cn(
          "grid items-start gap-5",
          wide && "lg:grid-cols-[minmax(0,1fr)_320px]"
        )}
      >
        <div className={cn("grid gap-4 sm:grid-cols-2", card)}>
          <FormInput
            formik={formik}
            name="name"
            label="Medicine Name"
            placeholder="e.g. Amoxicillin"
          />
          <FormInput
            formik={formik}
            name="genericName"
            label="Generic Name"
            placeholder="e.g. Amoxicillin Trihydrate"
          />
          <FormInput
            formik={formik}
            name="manufacturer"
            label="Manufacturer"
            placeholder="e.g. Pfizer"
          />
          <FormInput
            formik={formik}
            name="dosageForm"
            label="Dosage Form"
            placeholder="e.g. Oral Capsule"
          />
          <FormInput
            formik={formik}
            name="strength"
            label="Dosage / Strength"
            placeholder="e.g. 500mg"
          />
          <FormInput
            formik={formik}
            name="price"
            label="Price (₦)"
            inputMode="decimal"
            placeholder="0.00"
          />
          <FormInput
            formik={formik}
            name="quantity"
            label="Quantity in Stock"
            inputMode="numeric"
            placeholder="e.g. 150"
            className="sm:col-span-2"
          />
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-medium">
              Prescription Required
            </legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {[
                { value: "yes", label: "Yes, prescription required" },
                { value: "no", label: "No, over the counter (OTC)" },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="radio"
                    name="prescriptionRequired"
                    value={option.value}
                    checked={
                      formik.values.prescriptionRequired === option.value
                    }
                    onChange={formik.handleChange}
                    className="accent-primary size-4"
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {requirementError && (
              <p role="alert" className="text-destructive mt-1 text-xs">
                {requirementError}
              </p>
            )}
          </fieldset>
        </div>
        <div className="space-y-5">
          <div className={cn(card)}>
            <FormInput
              formik={formik}
              name="description"
              label="Medicine Description"
              multiline
            />
          </div>
          <div className={cn(card)}>
            <FormInput
              formik={formik}
              name="sideEffects"
              label="Known Side Effects & Cautions"
              multiline
            />
          </div>
        </div>
      </div>
      {children}
    </form>
  );
}
