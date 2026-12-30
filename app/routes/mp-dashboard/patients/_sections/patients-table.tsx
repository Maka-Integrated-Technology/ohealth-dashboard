import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { DataTable, type Column } from "~/components/shared/data-table";
import type { Patient } from "~/features/patients/types";

const COLUMNS: Column<Patient>[] = [
  {
    header: "Patient",
    cell: (patient) => <span className="font-medium">{patient.name}</span>,
  },
  { header: "ID", cell: (patient) => patient.patientCode },
  { header: "Condition", cell: (patient) => patient.condition },
  { header: "Last Visit", cell: (patient) => patient.lastVisit },
  {
    header: "Actions",
    cell: (patient) => (
      <Link
        to={`/pro/patients/${patient.id}`}
        aria-label={`View ${patient.name}`}
        className="border-border text-primary hover:bg-accent inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium"
      >
        View
        <ArrowRight className="size-3.5" />
      </Link>
    ),
  },
];

interface PatientsTableProps {
  patients: Patient[];
  isLoading: boolean;
  isError: boolean;
}

export function PatientsTable({
  patients,
  isLoading,
  isError,
}: PatientsTableProps) {
  return (
    <DataTable
      label="Patients"
      columns={COLUMNS}
      rows={patients}
      rowKey={(patient) => patient.id}
      isLoading={isLoading}
      isError={isError}
      emptyMessage="No patients match your search."
    />
  );
}
