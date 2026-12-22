import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import type { DocumentFiles } from "~/features/verification/hooks";
import type { DocumentRequirement } from "~/features/verification/types";
import { DocumentsForm } from "./documents-form";

export const SUPPORT_EMAIL = "support@ohealthltd.com";

interface VerificationAttentionProps {
  reason?: string | null;
  documents: DocumentRequirement[];
  isPending: boolean;
  error: unknown;
  onSubmit: (files: DocumentFiles) => void;
}

export function VerificationAttention({
  reason,
  documents,
  isPending,
  error,
  onSubmit,
}: VerificationAttentionProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className="border-border bg-card rounded-2xl border px-4 py-12 text-center sm:px-6">
      <div className="mx-auto max-w-md">
        <span className="bg-destructive mx-auto flex size-12 items-center justify-center rounded-full text-white">
          <X className="size-6" />
        </span>
        <h2 className="text-foreground mt-5 text-xl font-semibold">
          Verification Requires Attention
        </h2>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          We couldn&apos;t approve your verification. Please review your
          documents and update your submission.
        </p>
        {reason ? (
          <div className="bg-destructive/10 mt-5 rounded-xl p-4 text-left">
            <p className="text-destructive text-sm font-medium">Reason</p>
            <p className="text-foreground mt-1 text-sm break-words">{reason}</p>
          </div>
        ) : null}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Button className="h-11 rounded-xl" onClick={() => setOpen(true)}>
            Update Documents
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-xl">
            <a href={`mailto:${SUPPORT_EMAIL}`}>Contact Support</a>
          </Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Update your documents</DialogTitle>
            <DialogDescription>
              Upload valid, readable copies to restart your review.
            </DialogDescription>
          </DialogHeader>
          <DocumentsForm
            documents={documents}
            isPending={isPending}
            error={error}
            onSubmit={onSubmit}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
