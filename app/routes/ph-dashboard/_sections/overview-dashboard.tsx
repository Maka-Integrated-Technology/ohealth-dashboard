import { format } from "date-fns";
import { Award, Check, ClipboardList, PackageOpen, Pill } from "lucide-react";
import { Link } from "react-router";
import { DataTable, type Column } from "~/components/shared/data-table";
import type { Order, PharmacyOverview } from "~/features/pharmacy/types";
import { formatDay } from "~/lib/utils/format";
import {
  PageContainer,
  PageHeader,
  Panel,
  Pill as Badge,
  StatCards,
  StatusPill,
} from "./_primitives";

const COLUMNS: Column<Order>[] = [
  {
    header: "Order ID",
    cell: (order) => (
      <Link
        to={`/pharmacy/orders/${order.id}`}
        className="font-semibold hover:underline"
      >
        {order.id}
      </Link>
    ),
  },
  { header: "Customer", cell: (order) => order.patient.name },
  { header: "Medicine", cell: (order) => order.medicines[0]?.name ?? "—" },
  { header: "Status", cell: (order) => <StatusPill status={order.status} /> },
  { header: "Date", cell: (order) => formatDay(order.date) },
];

const VERIFICATION = [
  ["Pharmacy license verified", "Your operating license was approved."],
  ["Business registration verified", "Your registration was approved."],
  ["Onboarding complete", "Your account has full access."],
] as const;

export function OverviewDashboard({
  name,
  overview,
}: {
  name: string;
  overview?: PharmacyOverview;
}) {
  const stats = overview?.stats;
  const alerts = overview?.inventoryAlerts ?? [];

  return (
    <PageContainer>
      <PageHeader
        title={`Welcome back, ${name}`}
        description={`Today is ${format(new Date(), "EEEE, MMMM d, yyyy")}`}
      />

      <StatCards
        label="Pharmacy statistics"
        isLoading={!stats}
        stats={[
          {
            label: "Total Medicines",
            value: String(stats?.totalMedicines),
            icon: Pill,
          },
          {
            label: "Pending Orders",
            value: String(stats?.pendingOrders),
            icon: PackageOpen,
          },
          {
            label: "Prescriptions Filled",
            value: String(stats?.prescriptionsFilled),
            icon: ClipboardList,
          },
          {
            label: "Compliance Score",
            value: `${stats?.complianceScore}%`,
            icon: Award,
          },
        ]}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Panel>
          <div className="flex items-start justify-between gap-3 p-4">
            <div>
              <h2 className="font-semibold">Recent Orders</h2>
              <p className="text-muted-foreground text-sm">
                Medicine orders and fulfilment status
              </p>
            </div>
            <Link
              to="/pharmacy/orders"
              className="text-primary shrink-0 text-sm font-medium hover:underline"
            >
              View all
            </Link>
          </div>
          <DataTable
            label="Recent orders"
            columns={COLUMNS}
            rows={overview?.recentOrders ?? []}
            rowKey={(order) => order.id}
            isLoading={!overview}
            emptyMessage="No orders yet."
          />
        </Panel>

        <div className="space-y-5">
          <Panel className="p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Inventory Alerts</h2>
              {alerts.length > 0 && (
                <Badge tone="red">{alerts.length} to restock</Badge>
              )}
            </div>
            <ul className="divide-border mt-2 divide-y">
              {alerts.map((medicine) => (
                <li key={medicine.id} className="py-3 text-sm">
                  <Link
                    to={`/pharmacy/medicines?search=${encodeURIComponent(medicine.genericName)}`}
                    className="font-medium hover:underline"
                  >
                    {medicine.name}
                  </Link>
                  <p className="text-muted-foreground text-xs">
                    {medicine.dosageForm} •{" "}
                    <span className="text-destructive">
                      {medicine.quantity} units left
                    </span>
                  </p>
                </li>
              ))}
              {overview && alerts.length === 0 && (
                <li className="text-muted-foreground py-3 text-sm">
                  Every medicine is well stocked.
                </li>
              )}
            </ul>
          </Panel>

          <Panel className="p-4">
            <h2 className="font-semibold">Verification Details</h2>
            <ul className="mt-3 space-y-3">
              {VERIFICATION.map(([title, description]) => (
                <li key={title} className="flex gap-3 text-sm">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50">
                    <Check className="size-3.5" />
                  </span>
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="text-muted-foreground text-xs">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </PageContainer>
  );
}
