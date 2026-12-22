import type { ReactNode } from "react";
import { format } from "date-fns";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReportsOverview } from "~/features/pharmacy/types";
import { formatCompactNaira, formatNaira } from "~/lib/utils/format";
import { Panel } from "../../_sections/_primitives";

const COLORS = ["#2563eb", "#f59e0b", "#0d9488"];
const TOOLTIP_STYLE = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
};

export function ChartCard({
  title,
  description,
  link,
  children,
}: {
  title: string;
  description: string;
  link?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <Panel className="p-4">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="text-muted-foreground text-xs">{description}</p>
        </div>
        {link && (
          <Link
            to={link.to}
            className="text-primary flex shrink-0 items-center gap-1 text-sm font-medium hover:underline print:hidden"
          >
            {link.label} <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
      {children}
    </Panel>
  );
}

function TrendChart({
  data,
  dataKey,
  label,
  color,
  formatAxis,
  formatValue,
}: {
  data: ReportsOverview["trend"];
  dataKey: "revenue" | "orders";
  label: string;
  color: string;
  formatAxis: (value: number) => string;
  formatValue: (value: number) => string;
}) {
  return (
    <figure>
      <figcaption className="text-muted-foreground mb-2 text-xs font-medium">
        {label}
      </figcaption>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickFormatter={(value: string) =>
                format(new Date(value), "d MMM")
              }
              minTickGap={16}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={48}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickFormatter={formatAxis}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelFormatter={(value) =>
                format(new Date(String(value)), "d MMM yyyy")
              }
              formatter={(value) => [formatValue(Number(value)), label]}
            />
            <Area
              dataKey={dataKey}
              type="monotone"
              stroke={color}
              strokeWidth={2}
              fill={color}
              fillOpacity={0.1}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export function RevenueOrderTrend({
  data,
}: {
  data: ReportsOverview["trend"];
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <TrendChart
        data={data}
        dataKey="revenue"
        label="Revenue"
        color={COLORS[0]!}
        formatAxis={formatCompactNaira}
        formatValue={formatNaira}
      />
      <TrendChart
        data={data}
        dataKey="orders"
        label="Orders"
        color={COLORS[2]!}
        formatAxis={String}
        formatValue={(value) => value.toLocaleString("en-NG")}
      />
    </div>
  );
}

export function BreakdownDonut({
  data,
  centre,
  caption,
  suffix = "",
}: {
  data: { label: string; value: number }[];
  centre: string;
  caption: string;
  suffix?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="relative size-36">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="72%"
              outerRadius="100%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((item, index) => (
                <Cell key={item.label} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold">{centre}</span>
          <span className="text-muted-foreground text-xs">{caption}</span>
        </div>
      </div>
      <ul className="min-w-36 flex-1 space-y-2 text-sm">
        {data.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 rounded-full"
              style={{ background: COLORS[index % COLORS.length] }}
            />
            <span className="text-muted-foreground flex-1">{item.label}</span>
            <span className="font-medium">
              {item.value.toLocaleString("en-NG")}
              {suffix}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RiskBars({ data }: { data: ReportsOverview["inventoryRisk"] }) {
  const highest = Math.max(1, ...data.map((item) => item.value));
  return (
    <ul className="space-y-4 text-sm">
      {data.map((item) => (
        <li key={item.label}>
          <div className="mb-1.5 flex justify-between">
            <span className="text-muted-foreground">{item.label}</span>
            <span className="font-medium">{item.value}</span>
          </div>
          <div className="bg-muted h-2 rounded-full">
            <div
              className="bg-primary h-full rounded-full"
              style={{ width: `${(item.value / highest) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
