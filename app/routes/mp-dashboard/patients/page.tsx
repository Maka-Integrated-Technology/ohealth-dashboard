import { useSearchParams } from "react-router";
import { Breadcrumb } from "~/components/shared/breadcrumb";
import { usePatients } from "~/features/patients/hooks";
import { useListParams } from "~/hooks/use-list-params";
import { Pagination } from "./_sections/pagination";
import { PatientsHeader } from "./_sections/patients-header";
import { PatientsTable } from "./_sections/patients-table";

const PAGE_SIZE = 9;

export default function PatientsPage() {
  const [searchParams] = useSearchParams();
  const { search, page, setParam, setPage } = useListParams();
  const condition = searchParams.get("condition") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const [sortBy, sortOrder] = sort.split("-");

  const { data, isLoading, isError } = usePatients({
    search,
    condition: condition || undefined,
    sort_by: sortBy || undefined,
    sort_order: sortOrder,
    page,
    pageSize: PAGE_SIZE,
  });

  const patients = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="p-4 sm:p-6">
      <Breadcrumb
        items={[{ label: "Dashboard", to: "/pro" }, { label: "Patients" }]}
      />

      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">
          Patients&apos; Records
        </h1>
        <p className="text-muted-foreground text-sm">
          View and manage your patients&apos; information
        </p>
      </div>

      <PatientsHeader
        search={search}
        condition={condition}
        sort={sort}
        onChange={setParam}
      />

      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <PatientsTable
          patients={patients}
          isLoading={isLoading}
          isError={isError}
        />
      </div>

      {!isLoading && (
        <>
          <p className="text-muted-foreground mt-3 text-xs">
            Showing {patients.length} out of {total} patients
          </p>
          <Pagination
            page={page}
            totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
