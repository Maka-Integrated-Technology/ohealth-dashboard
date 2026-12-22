import { useState } from "react";
import {
  Eye,
  FileText,
  Pencil,
  Pill,
  Plus,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Link } from "react-router";
import { DataTable, type Column } from "~/components/shared/data-table";
import { FilterSelect, SearchField } from "~/components/shared/list-filters";
import { ListPagination } from "~/components/shared/list-pagination";
import { Button } from "~/components/ui/button";
import { useMedicines } from "~/features/pharmacy/hooks";
import type { Medicine } from "~/features/pharmacy/types";
import { useListParams } from "~/hooks/use-list-params";
import { formatNaira } from "~/lib/utils/format";
import {
  PageContainer,
  PageHeader,
  Panel,
  Pill as Badge,
  StatCards,
  StatusPill,
} from "../_sections/_primitives";
import {
  MedicineDialogs,
  type MedicineAction,
} from "./_sections/medicine-dialogs";

const STOCK_OPTIONS = [
  { value: "in_stock", label: "In stock" },
  { value: "low_stock", label: "Low stock" },
  { value: "out_of_stock", label: "Out of stock" },
];
const PRESCRIPTION_OPTIONS = [
  { value: "required", label: "Prescription required" },
  { value: "otc", label: "Over the counter" },
];
const ACTIONS = [
  { mode: "view", label: "View", icon: Eye },
  { mode: "edit", label: "Edit", icon: Pencil },
  { mode: "delete", label: "Delete", icon: Trash2 },
] as const;

export default function MedicinesPage() {
  const { search, status, type, page, setParam, setPage } = useListParams();
  const { data, isLoading, isError } = useMedicines({
    search,
    status,
    type,
    page,
  });
  const [action, setAction] = useState<MedicineAction | null>(null);
  const stats = data?.stats;

  const columns: Column<Medicine>[] = [
    {
      header: "Medicine name",
      cell: (medicine) => <span className="font-medium">{medicine.name}</span>,
    },
    { header: "Price", cell: (medicine) => formatNaira(medicine.price) },
    {
      header: "Availability",
      cell: (medicine) => <StatusPill status={medicine.availability} />,
    },
    {
      header: "Prescription",
      cell: ({ prescriptionRequired }) => (
        <Badge tone={prescriptionRequired ? "gray" : "blue"}>
          {prescriptionRequired ? "Required" : "OTC"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      cell: (medicine) => (
        <span className="flex gap-1">
          {ACTIONS.map(({ mode, label, icon: Icon }) => (
            <Button
              key={mode}
              variant={mode === "delete" ? "destructive" : "ghost"}
              size="icon"
              aria-label={`${label} ${medicine.name}`}
              onClick={() => setAction({ mode, medicine })}
            >
              <Icon />
            </Button>
          ))}
        </span>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Medicine Catalog"
        description="Manage, monitor and update your inventory records."
      >
        <Button asChild className="h-10 px-4">
          <Link to="/pharmacy/medicines/new">
            <Plus /> Add New Medicine
          </Link>
        </Button>
      </PageHeader>

      <StatCards
        label="Catalog summary"
        isLoading={!stats}
        stats={[
          {
            label: "Total Catalog Items",
            value: String(stats?.total),
            icon: Pill,
          },
          {
            label: "Low & Out of Stock Alerts",
            value: String(stats?.alerts),
            hint: stats?.alerts ? "Restock soon" : "All stocked",
            icon: TriangleAlert,
            tone: "amber",
          },
          {
            label: "Prescription Required Ratio",
            value: `${Math.round(((stats?.required ?? 0) / (stats?.total || 1)) * 100)}%`,
            icon: FileText,
          },
        ]}
      />

      <Panel>
        <div className="grid gap-3 p-4 sm:grid-cols-3">
          <SearchField
            value={search}
            placeholder="Search medicines"
            onCommit={(value) => setParam("search", value)}
          />
          <FilterSelect
            label="All stock levels"
            value={status}
            options={STOCK_OPTIONS}
            onChange={(value) => setParam("status", value)}
          />
          <FilterSelect
            label="All prescription types"
            value={type}
            options={PRESCRIPTION_OPTIONS}
            onChange={(value) => setParam("type", value)}
          />
        </div>
        <DataTable
          label="Medicines"
          columns={columns}
          rows={data?.records ?? []}
          rowKey={(medicine) => medicine.id}
          isLoading={isLoading}
          isError={isError}
          emptyMessage={
            search || status || type
              ? "No medicines match your filters."
              : "Add your first medicine to start selling."
          }
        />
        {data && (
          <ListPagination {...data} noun="medicines" onPageChange={setPage} />
        )}
      </Panel>

      <MedicineDialogs action={action} onChange={setAction} />
    </PageContainer>
  );
}
