import { useState } from "react";
import { format } from "date-fns";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { useRescheduleAppointment } from "./hooks";

interface RescheduleDialogProps {
  appointment: { id: string; patientName: string; startsAt: string };
  onClose: () => void;
  onRescheduled?: () => void;
}

export function RescheduleDialog({
  appointment,
  onClose,
  onRescheduled,
}: RescheduleDialogProps) {
  const current = new Date(appointment.startsAt);
  const [date, setDate] = useState(format(current, "yyyy-MM-dd"));
  const [time, setTime] = useState(format(current, "HH:mm"));
  const [error, setError] = useState("");
  const { mutate: reschedule, isPending } = useRescheduleAppointment();

  function handleSubmit() {
    const next = new Date(`${date}T${time}`);
    if (Number.isNaN(next.getTime()) || next <= new Date()) {
      setError("Choose a date and time in the future.");
      return;
    }
    if (next.getTime() === current.getTime()) {
      setError("Choose a different date or time.");
      return;
    }
    reschedule(
      { id: appointment.id, startsAt: next.toISOString() },
      {
        onSuccess: () => {
          onClose();
          onRescheduled?.();
        },
      }
    );
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="p-5 sm:max-w-md">
        <DialogTitle className="text-lg font-semibold">
          Reschedule appointment
        </DialogTitle>
        <DialogDescription>
          Choose a new date and time for {appointment.patientName}.
        </DialogDescription>
        <form
          noValidate
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">
              Date
              <Input
                type="date"
                className="mt-1.5 h-10"
                min={format(new Date(), "yyyy-MM-dd")}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Time
              <Input
                type="time"
                className="mt-1.5 h-10"
                value={time}
                onChange={(event) => setTime(event.target.value)}
              />
            </label>
          </div>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="h-10 px-4"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-10 px-4" isLoading={isPending}>
              Reschedule
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
