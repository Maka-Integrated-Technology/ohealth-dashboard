import { useState } from "react";
import {
  CalendarDays,
  Check,
  CircleAlert,
  CirclePlus,
  ClipboardList,
  MessageCircleQuestion,
  Trash2,
  User,
} from "lucide-react";
import { ConfirmDialog } from "~/components/shared/confirm-dialog";
import { DataTable } from "~/components/shared/data-table";
import { Button } from "~/components/ui/button";
import type { Order, Prescription } from "~/features/pharmacy/types";
import { formatDay } from "~/lib/utils/format";
import { cn } from "~/lib/utils/helpers";
import { PageContainer, PageHeader, Panel, StatusPill } from "./_primitives";

interface RequestDetailsProps {
  noun: "Prescription" | "Order";
  back: { to: string; label: string };
  record: Prescription | Order;
  steps: { label: string; state: "done" | "current" | "upcoming" }[];
  extra?: [string, string][];
  primaryLabel?: string;
  canReject: boolean;
  note?: string;
  isPending: boolean;
  onPrimary: () => void;
  onReject: (reason: string, close: () => void) => void;
  onClarify: (question: string, close: () => void) => void;
}

function Person({
  role,
  name,
  lines,
}: {
  role: string;
  name: string;
  lines: string[];
}) {
  return (
    <Panel className="flex gap-3 p-4">
      <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
        <User className="size-5" />
      </span>
      <div className="min-w-0 text-sm">
        <p className="text-muted-foreground">{role}</p>
        <p className="font-semibold">{name}</p>
        {lines.map((line) => (
          <p key={line} className="text-muted-foreground">
            {line}
          </p>
        ))}
      </div>
    </Panel>
  );
}

export function RequestDetails({
  noun,
  back,
  record,
  steps,
  extra = [],
  primaryLabel,
  canReject,
  note,
  isPending,
  onPrimary,
  onReject,
  onClarify,
}: RequestDetailsProps) {
  const [dialog, setDialog] = useState<"reject" | "clarify" | null>(null);
  const { patient, professional } = record;
  const lowerNoun = noun.toLowerCase();
  const close = () => setDialog(null);

  return (
    <PageContainer>
      <PageHeader
        back={back}
        title={`${noun} Details`}
        badge={<StatusPill status={record.status} />}
        description={`${record.id} • Review the information before deciding how to proceed.`}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Person
              role="Patient"
              name={patient.name}
              lines={[
                `Age: ${patient.age} • ${patient.gender}`,
                `Phone: ${patient.phone}`,
              ]}
            />
            <Person
              role="Prescribing Professional"
              name={professional.name}
              lines={[
                professional.speciality,
                `Clinic: ${professional.clinic}`,
                `Phone: ${professional.phone}`,
              ]}
            />
          </div>

          <Panel>
            <h2 className="p-4 font-semibold">{noun} Information</h2>
            <dl className="grid gap-4 px-4 pb-4 text-sm sm:grid-cols-2">
              <div className="flex gap-3">
                <CalendarDays className="text-muted-foreground size-5 shrink-0" />
                <div>
                  <dt className="text-muted-foreground">{noun} date</dt>
                  <dd className="font-medium">{formatDay(record.date)}</dd>
                </div>
              </div>
              {extra.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <h3 className="flex items-center gap-3 px-4 pb-3 text-sm font-semibold">
              <CirclePlus className="text-muted-foreground size-5" /> Medicines
            </h3>
            <DataTable
              label={`${noun} medicines`}
              rows={record.medicines}
              rowKey={(medicine) => medicine.name}
              columns={[
                { header: "Medicine", cell: (item) => item.name },
                { header: "Generic", cell: (item) => item.genericName },
                { header: "Quantity", cell: (item) => item.quantity },
                { header: "Requirement", cell: (item) => item.requirement },
              ]}
            />
            <div className="border-border flex gap-3 border-t p-4 text-sm">
              <ClipboardList className="text-muted-foreground size-5 shrink-0" />
              <div>
                <h3 className="font-semibold">Relevant information</h3>
                <p className="text-muted-foreground mt-1">{record.notes}</p>
              </div>
            </div>
          </Panel>
        </div>

        <Panel className="space-y-4 p-4 text-sm">
          <h2 className="text-base font-semibold">{noun} Status</h2>
          <ol className="space-y-4">
            {steps.map(({ label, state }) => (
              <li
                key={label}
                aria-current={state === "current" ? "step" : undefined}
                className="flex items-center gap-3"
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded border",
                    state === "done" &&
                      "border-primary bg-primary text-primary-foreground",
                    state === "current" && "border-primary"
                  )}
                >
                  {state === "done" && <Check className="size-3.5" />}
                </span>
                <span
                  className={cn(
                    "font-medium",
                    state === "upcoming" && "text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>

          {record.rejectionReason && (
            <p className="bg-destructive/5 text-destructive rounded-lg p-3">
              <strong>Reason:</strong> {record.rejectionReason}
            </p>
          )}
          {record.clarification && (
            <p className="bg-muted rounded-lg p-3">
              <strong>Clarification requested:</strong> {record.clarification}
            </p>
          )}

          {primaryLabel && (
            <Button
              className="h-10 w-full"
              isLoading={isPending && !dialog}
              onClick={onPrimary}
            >
              {primaryLabel}
            </Button>
          )}
          {canReject && (
            <>
              <Button
                variant="outline"
                className="h-10 w-full"
                onClick={() => setDialog("clarify")}
              >
                Request clarification
              </Button>
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive h-10 w-full"
                onClick={() => setDialog("reject")}
              >
                Reject with Reasons
              </Button>
            </>
          )}
          {note && (
            <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <CircleAlert className="size-4 shrink-0" /> {note}
            </p>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={dialog === "reject"}
        onOpenChange={close}
        icon={Trash2}
        destructive
        title={`Reject ${noun}`}
        description={`Are you sure you want to reject this ${lowerNoun}? State your reason for rejecting it.`}
        reasonPlaceholder="State your reason here…"
        confirmLabel={`Reject ${noun}`}
        isPending={isPending}
        onConfirm={(reason) => onReject(reason, close)}
      />
      <ConfirmDialog
        open={dialog === "clarify"}
        onOpenChange={close}
        icon={MessageCircleQuestion}
        title="Request for clarification"
        description={`Ask for clarification on this ${lowerNoun}.`}
        reasonPlaceholder="Type in your request…"
        confirmLabel="Send Request"
        isPending={isPending}
        onConfirm={(question) => onClarify(question, close)}
      />
    </PageContainer>
  );
}
