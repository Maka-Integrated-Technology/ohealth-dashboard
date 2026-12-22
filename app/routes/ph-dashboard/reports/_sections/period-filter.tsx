import { format, subDays } from "date-fns";
import { useSearchParams } from "react-router";
import { Input } from "~/components/ui/input";
import { FilterSelect } from "~/components/shared/list-filters";
import { DEFAULT_PERIOD, parsePeriod } from "./period";

const OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "custom", label: "Custom range" },
];

export function PeriodFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const period = parsePeriod(searchParams.get("period"));
  const isCustom = period.includes("_");
  const [from = "", to = ""] = isCustom ? period.split("_") : [];
  const today = format(new Date(), "yyyy-MM-dd");

  function setPeriod(value: string) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value && value !== DEFAULT_PERIOD) next.set("period", value);
        else next.delete("period");
        next.delete("page");
        return next;
      },
      { replace: true }
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterSelect
        label="Last 30 days"
        value={isCustom ? "custom" : period}
        options={OPTIONS}
        className="w-40"
        onChange={(value) =>
          setPeriod(
            value === "custom"
              ? `${format(subDays(new Date(), 13), "yyyy-MM-dd")}_${today}`
              : value
          )
        }
      />
      {isCustom && (
        <>
          <Input
            type="date"
            aria-label="From date"
            className="h-10 w-auto"
            max={to}
            value={from}
            onChange={(event) =>
              event.target.value && setPeriod(`${event.target.value}_${to}`)
            }
          />
          <Input
            type="date"
            aria-label="To date"
            className="h-10 w-auto"
            min={from}
            max={today}
            value={to}
            onChange={(event) =>
              event.target.value && setPeriod(`${from}_${event.target.value}`)
            }
          />
        </>
      )}
    </div>
  );
}
