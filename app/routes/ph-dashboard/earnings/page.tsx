import { Banknote, Clock, Download, ReceiptText, Wallet } from "lucide-react";
import { Link } from "react-router";
import { DataTable } from "~/components/shared/data-table";
import { Button } from "~/components/ui/button";
import { usePharmacyEarnings } from "~/features/pharmacy/hooks";
import {
  downloadCsv,
  formatCompactNaira,
  formatDay,
  formatNaira,
} from "~/lib/utils/format";
import {
  PageContainer,
  PageHeader,
  Panel,
  StatCards,
  StatusPill,
} from "../_sections/_primitives";

export default function PharmacyEarningsPage() {
  const { data, isLoading, isError } = usePharmacyEarnings();
  const settlements = data?.settlements ?? [];

  return (
    <PageContainer>
      <PageHeader
        title="Earnings"
        description="Track sales income and settlements to your bank account."
      >
        <Button asChild variant="outline" className="h-10 px-4">
          <Link to="/pharmacy/settings?tab=payments">Settlement account</Link>
        </Button>
        <Button
          variant="outline"
          className="h-10 px-4"
          disabled={settlements.length === 0}
          onClick={() =>
            downloadCsv("settlements", [
              ["Settlement", "Date", "Orders", "Amount (NGN)", "Status"],
              ...settlements.map((item) => [
                item.id,
                item.date.slice(0, 10),
                String(item.orders),
                String(item.amount),
                item.status,
              ]),
            ])
          }
        >
          <Download /> Export CSV
        </Button>
      </PageHeader>

      <StatCards
        label="Earnings summary"
        isLoading={!data}
        stats={[
          {
            label: "Total Earnings",
            value: formatCompactNaira(data?.total ?? 0),
            icon: Wallet,
          },
          {
            label: "Settled",
            value: formatCompactNaira(data?.settled ?? 0),
            icon: Banknote,
            tone: "green",
          },
          {
            label: "Pending Settlement",
            value: formatCompactNaira(data?.pending ?? 0),
            icon: Clock,
            tone: "amber",
          },
          {
            label: "Paid Orders",
            value: (data?.paidOrders ?? 0).toLocaleString("en-NG"),
            icon: ReceiptText,
          },
        ]}
      />

      <Panel>
        <h2 className="p-4 font-semibold">Settlement history</h2>
        <DataTable
          label="Settlements"
          rows={settlements}
          rowKey={(item) => item.id}
          isLoading={isLoading}
          isError={isError}
          emptyMessage="Settlements will appear here after your first paid order."
          columns={[
            {
              header: "Settlement",
              cell: (item) => <span className="font-medium">{item.id}</span>,
            },
            { header: "Date", cell: (item) => formatDay(item.date) },
            { header: "Orders", cell: (item) => item.orders },
            { header: "Amount", cell: (item) => formatNaira(item.amount) },
            {
              header: "Status",
              cell: (item) => <StatusPill status={item.status} />,
            },
          ]}
        />
      </Panel>
    </PageContainer>
  );
}
