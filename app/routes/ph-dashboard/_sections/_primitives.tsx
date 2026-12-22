import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { cn } from "~/lib/utils/helpers";

const TONES = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300",
  green:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  red: "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-300",
  gray: "bg-muted text-muted-foreground",
} as const;

export type Tone = keyof typeof TONES;

const STATUS: Record<string, { label: string; tone: Tone }> = {
  in_stock: { label: "In Stock", tone: "green" },
  low_stock: { label: "Low Stock", tone: "amber" },
  out_of_stock: { label: "Out of Stock", tone: "red" },
  under_review: { label: "Under Review", tone: "amber" },
  accepted: { label: "Accepted", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
  new: { label: "New", tone: "blue" },
  processing: { label: "Processing", tone: "amber" },
  ready: { label: "Ready", tone: "blue" },
  delivered: { label: "Delivered", tone: "green" },
  completed: { label: "Completed", tone: "green" },
  pending: { label: "Pending", tone: "amber" },
  active: { label: "Active", tone: "green" },
  inactive: { label: "Inactive", tone: "gray" },
  invited: { label: "Invitation pending", tone: "amber" },
  successful: { label: "Successful", tone: "green" },
  mfa_verified: { label: "MFA verified", tone: "green" },
  failed: { label: "Failed", tone: "red" },
  awaiting_response: { label: "Awaiting response", tone: "amber" },
  open: { label: "Open", tone: "blue" },
  action_needed: { label: "Action needed", tone: "red" },
  resolved: { label: "Resolved", tone: "gray" },
  high: { label: "High", tone: "amber" },
  urgent: { label: "Urgent", tone: "red" },
};

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-md px-2 py-1 text-xs leading-none font-medium whitespace-nowrap",
        TONES[tone]
      )}
    >
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const { label, tone } = STATUS[status] ?? {
    label: status,
    tone: "gray" as const,
  };
  return <Pill tone={tone}>{label}</Pill>;
}

export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background min-h-full w-full px-4 py-5 sm:px-6 lg:px-7">
      <div className="mx-auto w-full max-w-[1200px] space-y-5">{children}</div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  back,
  badge,
  children,
}: {
  title: string;
  description: string;
  back?: { to: string; label: string };
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header>
      {back && (
        <Link
          to={back.to}
          className="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-1.5 text-sm print:hidden"
        >
          <ArrowLeft className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-foreground text-xl font-bold tracking-tight sm:text-2xl">
              {title}
            </h1>
            {badge}
          </div>
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
        </div>
        {children && (
          <div className="flex flex-wrap gap-2 print:hidden">{children}</div>
        )}
      </div>
    </header>
  );
}

export interface Stat {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: Tone;
}

export function StatCards({
  label,
  stats,
  isLoading,
}: {
  label: string;
  stats: Stat[];
  isLoading?: boolean;
}) {
  return (
    <section
      aria-label={label}
      aria-busy={isLoading}
      className="grid grid-cols-2 gap-3 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none"
    >
      {stats.map(({ label: name, value, hint, icon: Icon, tone = "blue" }) => (
        <Panel key={name} className="p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-muted-foreground text-xs sm:text-sm">{name}</p>
            {Icon && (
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg",
                  TONES[tone]
                )}
              >
                <Icon className="size-4" />
              </span>
            )}
          </div>
          <p className="text-foreground mt-2 text-xl font-bold break-words sm:text-2xl">
            {isLoading ? "—" : value}
          </p>
          {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
        </Panel>
      ))}
    </section>
  );
}

export function Panel({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "border-border bg-card min-w-0 rounded-xl border",
        className
      )}
      {...props}
    />
  );
}

export function LoadFailed({ what }: { what: string }) {
  return (
    <Panel className="text-muted-foreground p-10 text-center text-sm">
      We couldn&apos;t load {what}. Refresh the page to try again.
    </Panel>
  );
}
