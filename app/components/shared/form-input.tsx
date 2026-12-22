import type { FormikErrors, FormikTouched } from "formik";
import type { ChangeEvent, FocusEvent } from "react";
import { PasswordInput } from "~/components/shared/password-input";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils/helpers";

type Field = HTMLInputElement | HTMLTextAreaElement;

interface FormInputProps<T extends Record<keyof T, string>> {
  formik: {
    values: T;
    errors: FormikErrors<T>;
    touched: FormikTouched<T>;
    handleChange: (event: ChangeEvent<Field>) => void;
    handleBlur: (event: FocusEvent<Field>) => void;
  };
  name: keyof T & string;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "time";
  inputMode?: "decimal" | "numeric";
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
  multiline?: boolean;
  disabled?: boolean;
  className?: string;
}

/** A themed Formik field for dashboard forms. */
export function FormInput<T extends Record<keyof T, string>>({
  formik,
  name,
  label,
  type = "text",
  hint,
  multiline,
  className,
  ...rest
}: FormInputProps<T>) {
  const error = formik.touched[name]
    ? (formik.errors[name] as string | undefined)
    : undefined;
  const message = error ?? hint;
  const id = `field-${name}`;
  const props = {
    ...rest,
    id,
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    "aria-invalid": Boolean(error),
    "aria-describedby": message ? `${id}-message` : undefined,
  };

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {multiline ? (
        <Textarea {...props} />
      ) : type === "password" ? (
        <PasswordInput {...props} className="h-10 pr-10" />
      ) : (
        <Input {...props} type={type} className="h-10" />
      )}
      {message && (
        <p
          id={`${id}-message`}
          className={cn(
            "text-xs",
            error ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
