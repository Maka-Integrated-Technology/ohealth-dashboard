import { useFormik } from "formik";
import { AlertCircle, Loader2 } from "lucide-react";
import * as Yup from "yup";
import { DocumentUpload } from "~/components/onboarding/document-upload";
import { Button } from "~/components/ui/button";
import type { UploadedDocument } from "~/features/professional-onboarding/types";
import type { DocumentFiles } from "~/features/verification/hooks";
import type { DocumentRequirement } from "~/features/verification/types";
import { getApiErrorMessage } from "~/lib/utils/error-handler";

interface DocumentsFormProps {
  documents: DocumentRequirement[];
  isPending: boolean;
  error: unknown;
  onSubmit: (files: DocumentFiles) => void;
}

type Values = Record<string, UploadedDocument | null>;

export function DocumentsForm({
  documents,
  isPending,
  error,
  onSubmit,
}: DocumentsFormProps) {
  const formik = useFormik<Values>({
    initialValues: Object.fromEntries(documents.map((d) => [d.type, null])),
    validationSchema: Yup.object(
      Object.fromEntries(
        documents.map((d) => [
          d.type,
          Yup.mixed().required(`${d.label} is required`),
        ])
      )
    ),
    onSubmit: (values) =>
      onSubmit(
        Object.fromEntries(
          Object.entries(values).flatMap(([type, doc]) =>
            doc?.file ? [[type, doc.file]] : []
          )
        )
      ),
  });

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="w-full space-y-4 text-left"
      noValidate
    >
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{getApiErrorMessage(error)}</span>
        </div>
      ) : null}
      {documents.map((document) => (
        <DocumentUpload
          key={document.type}
          id={document.type}
          label={document.label}
          placeholderText={document.placeholder}
          value={formik.values[document.type]}
          onChange={(value) => void formik.setFieldValue(document.type, value)}
          error={
            formik.submitCount > 0 ? formik.errors[document.type] : undefined
          }
          disabled={isPending}
        />
      ))}
      <p className="text-xs text-slate-500">
        Supported formats: PDF, JPG, JPEG, PNG (Max. 10MB)
      </p>
      <Button
        type="submit"
        disabled={isPending}
        className="h-12 w-full rounded-xl bg-blue-600 font-semibold text-white hover:bg-blue-700"
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Submitting documents…
          </>
        ) : (
          "Submit"
        )}
      </Button>
    </form>
  );
}
