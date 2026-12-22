import { Hourglass, PackageCheck, PackagePlus, Truck } from "lucide-react";
import { DataTable, type Column } from "~/components/shared/data-table";
import { FilterSelect, SearchField } from "~/components/shared/list-filters";
import { ListPagination } from "~/components/shared/list-pagination";
import { useOrders } from "~/features/pharmacy/hooks";
import type { Order } from "~/features/pharmacy/types";
import { useListParams } from "~/hooks/use-list-params";
import {
  PageContainer,
  PageHeader,
  Panel,
  StatCards,
  StatusPill,
} from "../_sections/_primitives";
import { ViewLink } from "../_sections/view-link";

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "processing", label: "Processing" },
  { value: "ready", label: "Ready" },
  { value: "delivered", label: "Delivered" },
  { value: "rejected", label: "Rejected" },
];
const FULFILMENT_OPTIONS = [
  { value: "pickup", label: "Pickup" },
  { value: "delivery", label: "Delivery" },
];

const COLUMNS: Column<Order>[] = [
  {
    header: "Order ID",
    cell: (order) => <span className="font-medium">{order.id}</span>,
  },
  { header: "Patient", cell: (order) => order.patient.name },
  { header: "Medicines", cell: (order) => order.medicines[0]?.name ?? "—" },
  {
    header: "Delivery/Pickup",
    cell: (order) => (order.fulfilment === "pickup" ? "Pickup" : "Delivery"),
  },
  { header: "Status", cell: (order) => <StatusPill status={order.status} /> },
  {
    header: "Actions",
    cell: (order) => (
      <ViewLink
        to={`/pharmacy/orders/${order.id}`}
        label={`View order ${order.id}`}
      />
    ),
  },
];

export default function OrdersPage() {
  const { search, status, type, page, setParam, setPage } = useListParams();
  const { data, isLoading, isError } = useOrders({
    search,
    status,
    type,
    page,
  });
  const stats = data?.stats;

  return (
    <PageContainer>
      <PageHeader
        title="Orders"
        description="View and manage medicine orders received from OHealth patients."
      />

      <StatCards
        label="Order summary"
        isLoading={!stats}
        stats={[
          {
            label: "New Orders",
            value: String(stats?.new),
            hint: "Waiting for you",
            icon: PackagePlus,
          },
          {
            label: "Processing",
            value: String(stats?.processing),
            hint: "Being prepared",
            icon: Hourglass,
            tone: "amber",
          },
          {
            label: "Ready for Fulfilment",
            value: String(stats?.ready),
            hint: "For delivery or pickup",
            icon: PackageCheck,
          },
          {
            label: "Delivered",
            value: String(stats?.delivered),
            hint: "Marked delivered",
            icon: Truck,
            tone: "green",
          },
        ]}
      />

      <Panel>
        <div className="grid gap-3 p-4 sm:grid-cols-3">
          <SearchField
            value={search}
            placeholder="Search orders"
            onCommit={(value) => setParam("search", value)}
          />
          <FilterSelect
            label="All statuses"
            value={status}
            options={STATUS_OPTIONS}
            onChange={(value) => setParam("status", value)}
          />
          <FilterSelect
            label="Delivery and pickup"
            value={type}
            options={FULFILMENT_OPTIONS}
            onChange={(value) => setParam("type", value)}
          />
        </div>
        <DataTable
          label="Orders"
          columns={COLUMNS}
          rows={data?.records ?? []}
          rowKey={(order) => order.id}
          isLoading={isLoading}
          isError={isError}
          emptyMessage={
            search || status || type
              ? "No orders match your filters."
              : "Orders placed by patients will appear here."
          }
        />
        {data && (
          <ListPagination {...data} noun="orders" onPageChange={setPage} />
        )}
      </Panel>
    </PageContainer>
  );
}
