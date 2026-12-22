import { useSearchParams } from "react-router";
import { Skeleton } from "~/components/ui/skeleton";
import { Switch } from "~/components/ui/switch";
import { useReports } from "~/features/pharmacy/hooks";
import { cn } from "~/lib/utils/helpers";
import {
  LoadFailed,
  PageContainer,
  PageHeader,
  Panel,
} from "../_sections/_primitives";
import { parsePeriod } from "./_sections/period";
import { PeriodFilter } from "./_sections/period-filter";
import {
  BreakdownDonut,
  ChartCard,
  RevenueOrderTrend,
  RiskBars,
} from "./_sections/report-charts";

export default function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const period = parsePeriod(searchParams.get("period"));
  const compare = searchParams.get("compare") !== "off";
  const { data, isError } = useReports(period);

  const query = searchParams.get("period") ? `?period=${period}` : "";
  const metric = (label: string) =>
    data?.metrics.find((item) => item.label === label)?.value ?? "—";

  function toggleCompare(enabled: boolean) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (enabled) next.delete("compare");
        else next.set("compare", "off");
        return next;
      },
      { replace: true }
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Reports & Analytics"
        description="Understand sales, dispensing activity, inventory health and delivery performance."
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PeriodFilter />
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={compare} onCheckedChange={toggleCompare} />
          Compare with previous period
        </label>
      </div>

      {isError ? (
        <LoadFailed what="your reports" />
      ) : !data ? (
        <Skeleton className="h-[480px] w-full" />
      ) : (
        <>
          <section
            aria-label="Key figures"
            className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            {data.metrics.map((item) => (
              <Panel key={item.label} className="p-4">
                <p className="text-muted-foreground text-xs sm:text-sm">
                  {item.label}
                </p>
                <p className="mt-2 text-lg font-bold break-words sm:text-xl">
                  {item.value}
                </p>
                {compare && (
                  <p
                    className={cn(
                      "mt-1 text-xs",
                      item.good ? "text-emerald-600" : "text-destructive"
                    )}
                  >
                    {item.change} vs previous period
                  </p>
                )}
              </Panel>
            ))}
          </section>

          <ChartCard
            title="Revenue and order trend"
            description="Sales income and orders over the selected period"
          >
            <RevenueOrderTrend data={data.trend} />
          </ChartCard>

          <div className="grid gap-5 lg:grid-cols-3">
            <ChartCard
              title="Order mix"
              description="Share of orders by type"
              link={{
                to: `/pharmacy/reports/sales${query}`,
                label: "View report",
              }}
            >
              <BreakdownDonut
                data={data.orderMix}
                centre={metric("Total orders")}
                caption="orders"
                suffix="%"
              />
            </ChartCard>
            <ChartCard
              title="Delivery performance"
              description="Completed, failed and pending"
              link={{
                to: `/pharmacy/reports/delivery${query}`,
                label: "Details",
              }}
            >
              <BreakdownDonut
                data={data.delivery}
                centre={metric("Delivery success")}
                caption="success"
              />
            </ChartCard>
            <ChartCard
              title="Inventory risk"
              description="Products that need attention"
              link={{
                to: "/pharmacy/reports/inventory",
                label: "Open inventory",
              }}
            >
              <RiskBars data={data.inventoryRisk} />
            </ChartCard>
          </div>
        </>
      )}
    </PageContainer>
  );
}
