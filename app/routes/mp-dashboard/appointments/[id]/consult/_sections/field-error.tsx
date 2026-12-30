import { ErrorMessage } from "formik";

export function FieldError({ name }: { name: string }) {
  return (
    <ErrorMessage name={name}>
      {(message) => (
        <p role="alert" className="text-destructive text-xs">
          {message}
        </p>
      )}
    </ErrorMessage>
  );
}
