import type { FormikErrors, FormikTouched } from "formik";
import type { ChangeEvent, FocusEvent } from "react";
import { PasswordInput } from "~/components/shared/password-input";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils/helpers";

type TextValues<T> = { [K in keyof T]: string };

interface FormFieldProps<T extends TextValues<T>> {
  formik: {
    values: T;
    errors: FormikErrors<T>;
    touched: FormikTouched<T>;
    handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
    handleBlur: (event: FocusEvent<HTMLInputElement>) => void;
  };
  name: keyof T & string;
  label: string;
  type?: "text" | "email" | "tel" | "password";
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
}

export function FormField<T extends TextValues<T>>({
  formik,
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
  hint,
}: FormFieldProps<T>) {
  const error = formik.touched[name]
    ? (formik.errors[name] as string | undefined)
    : undefined;
  const message = error ?? hint;
  const props = {
    id: name,
    name,
    placeholder,
    autoComplete,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    "aria-invalid": Boolean(error),
    "aria-describedby": message ? `${name}-message` : undefined,
    className: "h-12 rounded-xl bg-white px-4",
  };

  return (
    <div className="space-y-1.5 text-left">
      <label htmlFor={name} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      {type === "password" ? (
        <PasswordInput {...props} />
      ) : (
        <Input type={type} {...props} />
      )}
      {message ? (
        <p
          id={`${name}-message`}
          className={cn("text-xs", error ? "text-red-600" : "text-slate-500")}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
