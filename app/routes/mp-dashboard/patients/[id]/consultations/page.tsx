import { useParams } from "react-router";
import { Skeleton } from "~/components/ui/skeleton";
import { Empty } from "~/components/ui/empty";
import { Video, MessageSquare, FileText } from "lucide-react";
import { Breadcrumb } from "~/components/shared/breadcrumb";
import {
  usePatientDetail,
  usePatientConsultations,
} from "~/features/patients/hooks";
import { PatientHeader } from "../_sections/patient-header";

export default function PatientConsultationsPage() {
  const { id } = useParams();
  const { data: patient, isLoading: isLoadingPatient } = usePatientDetail(id);
  const { data: consultations = [], isLoading: isLoadingConsultations } =
    usePatientConsultations(id);

  if (isLoadingPatient) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="p-4 sm:p-6">
        <Empty>
          <p className="text-muted-foreground text-sm">
            Couldn&apos;t load this patient&apos;s record.
          </p>
        </Empty>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <Breadcrumb
        items={[
          { label: "Dashboard", to: "/pro" },
          { label: "Patients", to: "/pro/patients" },
          { label: patient.name, to: `/pro/patients/${patient.id}` },
          { label: "Consultations" },
        ]}
      />

      <PatientHeader patient={patient} />

      <div className="border-border bg-card mt-6 rounded-lg border p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="text-primary size-4" />
            <h2 className="text-foreground text-xs font-semibold tracking-wide uppercase">
              Consultation History
            </h2>
          </div>
          <span className="text-muted-foreground text-sm">
            {consultations.length} Consultations
          </span>
        </div>

        {isLoadingConsultations ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : consultations.length === 0 ? (
          <Empty>
            <p className="text-muted-foreground text-sm">
              No consultations recorded yet.
            </p>
          </Empty>
        ) : (
          <div className="divide-border divide-y">
            {consultations.map((c) => (
              <div key={c.id} className="flex gap-4 py-4 first:pt-0">
                <div className="w-14 shrink-0 text-center">
                  <p className="text-foreground text-lg leading-none font-bold">
                    {c.date.split(" ")[0]}
                  </p>
                  <p className="text-muted-foreground text-xs uppercase">
                    {c.date.split(" ").slice(1).join(" ")}
                  </p>
                </div>
                <div className="flex-1">
                  <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                    {c.type === "Chat" ? (
                      <MessageSquare className="size-3.5" />
                    ) : (
                      <Video className="size-3.5" />
                    )}
                    {c.type} consultation
                  </div>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {c.dayLabel}
                  </p>
                  <p className="text-foreground mt-1 text-sm leading-relaxed">
                    {c.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
