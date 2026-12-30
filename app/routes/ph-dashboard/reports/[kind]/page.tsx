import { Download, Printer } from "lucide-react";
import { Navigate, useParams, useSearchParams } from "react-router";
import { DataTable } from "~/components/shared/data-table";
import { FilterSelect, SearchField } from "~/components/shared/list-filters";
import { ListPagination } from "~/components/shared/list-pagination";
import { Button } from "~/components/ui/button";
import { useReport } from "~/features/pharmacy/hooks";
import type { ReportKind } from "~/features/pharmacy/types";
import { useListParams } from "~/hooks/use-list-params";
import { downloadCsv } from "~/lib/utils/format";
import {
  PageContainer,
  PageHeader,
  Panel,
  Pill,
  StatCards,
  type Tone,
} from "../../_sections/_primitives";
import { parsePeriod } from "../_sections/period";
import { PeriodFilter } from "../_sections/period-filter";

const PAGE_SIZE = 6;

const REPORTS: Record<ReportKind, { title: string; description: string }> = {
  sales: {
    title: "Sales report",
    description: "Orders, revenue and payment status.",
  },
  delivery: {
    title: "Delivery performance",
    description: "Dispatch, rider and delivery time records.",
  },
  inventory: {
    title: "Inventory report",
    description: "Stock levels and products that need attention.",
  },
};

const TONES: Record<string, Tone> = {
  Paid: "green",
  Delivered: "green",
  Healthy: "green",
  Failed: "red",
  "Out of stock": "red",
};

const isReportKind = (value = ""): value is ReportKind =>
  Object.hasOwn(REPORTS, value);

export default function ReportPage() {
  const { kind } = useParams();
  if (!isReportKind(kind)) return <Navigate to="/pharmacy/reports" replace />;
  return <Report key={kind} kind={kind} />;
}

function Report({ kind }: { kind: ReportKind }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { search, status, page, setParam, setPage } = useListParams();
  const sort = searchParams.get("sort") ?? "";
  const period = parsePeriod(searchParams.get("period"));
  const { data, isLoading, isError } = useReport(kind, period);
  const { title, description } = REPORTS[kind];
  const columns = data?.columns ?? [];

  const rows = (data?.rows ?? []).filter(
    (row) =>
      (!status || row.status === status) &&
      Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase())
  );
  if (columns.some((column) => column.key === sort))
    rows.sort((a, b) =>
      (a[sort] ?? "").localeCompare(b[sort] ?? "", "en", { numeric: true })
    );
  const lastPage = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, lastPage);

  return (
    <PageContainer>
      <PageHeader
        back={{ to: "/pharmacy/reports", label: "Reports & Analytics" }}
        title={title}
        description={description}
      >
        <Button
          variant="outline"
          className="h-10 px-4"
          disabled={rows.length === 0}
          onClick={() =>
            downloadCsv(`${kind}-report`, [
              columns.map((column) => column.label),
              ...rows.map((row) =>
                columns.map((column) => row[column.key] ?? "")
              ),
            ])
          }
        >
          <Download /> Export CSV
        </Button>
        <Button
          variant="outline"
          className="h-10 px-4"
          onClick={() => window.print()}
        >
          <Printer /> Print report
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {kind !== "inventory" && <PeriodFilter />}
        <FilterSelect
          label="All statuses"
          value={status}
          className="w-44"
          options={(data?.statuses ?? []).map((value) => ({
            value,
            label: value,
          }))}
          onChange={(value) => setParam("status", value)}
        />
        <FilterSelect
          label="Sort by default"
          value={sort}
          className="w-44"
          options={columns.map(({ key, label }) => ({
            value: key,
            label: `Sort by ${label.toLowerCase()}`,
          }))}
          onChange={(value) => setParam("sort", value)}
        />
        <Button
          variant="ghost"
          className="h-10"
          onClick={() => setSearchParams({}, { replace: true })}
        >
          Reset filters
        </Button>
      </div>

      {data && <StatCards label={`${title} summary`} stats={data.metrics} />}

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <h2 className="font-semibold">Detailed records</h2>
          <SearchField
            value={search}
            placeholder="Search records"
            className="w-full sm:w-64 print:hidden"
            onCommit={(value) => setParam("search", value)}
          />
        </div>
        <DataTable
          label="Detailed records"
          rows={rows.slice(
            (currentPage - 1) * PAGE_SIZE,
            currentPage * PAGE_SIZE
          )}
          rowKey={(row) => row.id ?? row.name ?? ""}
          isLoading={isLoading}
          isError={isError}
          emptyMessage="No records match your filters."
          columns={columns.map(({ key, label }) => ({
            header: label,
            cell: (row: Record<string, string>) =>
              key === "status" ? (
                <Pill tone={TONES[row.status ?? ""] ?? "amber"}>
                  {row.status}
                </Pill>
              ) : (
                row[key]
              ),
          }))}
        />
        <ListPagination
          page={currentPage}
          pageSize={PAGE_SIZE}
          total={rows.length}
          noun="records"
          onPageChange={setPage}
        />
      </Panel>
    </PageContainer>
  );
}
