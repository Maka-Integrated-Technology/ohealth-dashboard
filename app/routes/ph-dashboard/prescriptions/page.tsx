import { FileCheck, FileText, TriangleAlert } from "lucide-react";
import { Link } from "react-router";
import { DataTable, type Column } from "~/components/shared/data-table";
import { FilterSelect, SearchField } from "~/components/shared/list-filters";
import { ListPagination } from "~/components/shared/list-pagination";
import { Button } from "~/components/ui/button";
import { usePrescriptions } from "~/features/pharmacy/hooks";
import type { Prescription } from "~/features/pharmacy/types";
import { useListParams } from "~/hooks/use-list-params";
import { formatDay } from "~/lib/utils/format";
import {
  PageContainer,
  PageHeader,
  Panel,
  StatCards,
  StatusPill,
} from "../_sections/_primitives";
import { ViewLink } from "../_sections/view-link";

const STATUS_OPTIONS = [
  { value: "under_review", label: "Under review" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

const COLUMNS: Column<Prescription>[] = [
  {
    header: "Patient",
    cell: (item) => <span className="font-medium">{item.patient.name}</span>,
  },
  { header: "Prescriber", cell: (item) => item.professional.name },
  { header: "Medicines", cell: (item) => item.medicines[0]?.name ?? "—" },
  { header: "Date", cell: (item) => formatDay(item.date) },
  { header: "Status", cell: (item) => <StatusPill status={item.status} /> },
  {
    header: "Actions",
    cell: (item) => (
      <ViewLink
        to={`/pharmacy/prescriptions/${item.id}`}
        label={`View prescription for ${item.patient.name}`}
      />
    ),
  },
];

export default function PrescriptionsPage() {
  const { search, status, page, setParam, setPage } = useListParams();
  const { data, isLoading, isError } = usePrescriptions({
    search,
    status,
    page,
  });
  const stats = data?.stats;

  return (
    <PageContainer>
      <PageHeader
        title="Prescriptions"
        description="Review prescriptions submitted by patients and take the appropriate action."
      >
        <Button asChild className="h-10 px-4">
          <Link to="/pharmacy/orders">View Orders</Link>
        </Button>
      </PageHeader>

      <StatCards
        label="Prescription summary"
        isLoading={!stats}
        stats={[
          {
            label: "All Prescriptions",
            value: String(stats?.total),
            icon: FileText,
          },
          {
            label: "Awaiting Review",
            value: String(stats?.awaiting),
            hint: stats?.awaiting ? "Action required" : "All reviewed",
            icon: TriangleAlert,
            tone: "amber",
          },
          {
            label: "Accepted",
            value: String(stats?.accepted),
            icon: FileCheck,
            tone: "green",
          },
        ]}
      />

      <Panel>
        <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <SearchField
            value={search}
            placeholder="Search by patient, prescriber or medicine"
            onCommit={(value) => setParam("search", value)}
          />
          <FilterSelect
            label="All statuses"
            value={status}
            options={STATUS_OPTIONS}
            onChange={(value) => setParam("status", value)}
          />
        </div>
        <DataTable
          label="Prescriptions"
          columns={COLUMNS}
          rows={data?.records ?? []}
          rowKey={(item) => item.id}
          isLoading={isLoading}
          isError={isError}
          emptyMessage={
            search || status
              ? "No prescriptions match your filters."
              : "Prescriptions sent by patients will appear here."
          }
        />
        {data && (
          <ListPagination
            {...data}
            noun="prescriptions"
            onPageChange={setPage}
          />
        )}
      </Panel>
    </PageContainer>
  );
}
