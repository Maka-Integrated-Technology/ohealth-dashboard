import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils/helpers";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: LucideIcon;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  isPending?: boolean;
  /** When set, the dialog asks for text and passes it to `onConfirm`. */
  reasonPlaceholder?: string;
  children?: ReactNode;
  onConfirm: (reason: string) => void;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:max-w-md">
        <ConfirmDialogBody {...props} />
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDialogBody({
  onOpenChange,
  icon: Icon,
  title,
  description,
  confirmLabel,
  destructive = false,
  isPending = false,
  reasonPlaceholder,
  children,
  onConfirm,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState("");

  return (
    <form
      className="flex flex-col items-center gap-4 text-center"
      onSubmit={(event) => {
        event.preventDefault();
        onConfirm(reason.trim());
      }}
    >
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-xl",
          destructive
            ? "bg-destructive/10 text-destructive"
            : "bg-primary/10 text-primary"
        )}
      >
        <Icon className="size-5" />
      </span>
      <DialogTitle className="font-semibold">{title}</DialogTitle>
      <DialogDescription>{description}</DialogDescription>
      {children}
      {reasonPlaceholder && (
        <Textarea
          aria-label={reasonPlaceholder}
          placeholder={reasonPlaceholder}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      )}
      <div className="flex w-full flex-col-reverse gap-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          className="h-10 sm:flex-1"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className={cn(
            "h-10 sm:flex-1",
            destructive && "bg-destructive hover:bg-destructive/90 text-white"
          )}
          isLoading={isPending}
          disabled={Boolean(reasonPlaceholder) && !reason.trim()}
        >
          {confirmLabel}
        </Button>
      </div>
    </form>
  );
}
