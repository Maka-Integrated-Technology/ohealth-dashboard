import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import { Textarea } from "~/components/ui/textarea";
import { useSavePatientNote } from "./hooks";
import type { PatientNote } from "./types";

interface NoteDialogProps {
  patientId: string;
  note?: PatientNote;
  onClose: () => void;
}

export function NoteDialog({ patientId, note, onClose }: NoteDialogProps) {
  const [content, setContent] = useState(note?.text ?? "");
  const { mutate: saveNote, isPending } = useSavePatientNote();
  const trimmed = content.trim();

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="p-5 sm:max-w-lg">
        <DialogTitle className="text-lg font-semibold">
          {note ? "Edit note" : "Add note"}
        </DialogTitle>
        <DialogDescription>
          Notes are saved to this patient&apos;s record.
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            saveNote(
              { patientId, noteId: note?.id, content: trimmed },
              { onSuccess: onClose }
            );
          }}
        >
          <Textarea
            aria-label="Note"
            placeholder="Write your note…"
            className="min-h-36"
            maxLength={2000}
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="h-10 px-4"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 px-4"
              disabled={!trimmed || trimmed === note?.text}
              isLoading={isPending}
            >
              Save note
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
