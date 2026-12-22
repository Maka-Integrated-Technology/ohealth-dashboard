import { CalendarOff } from "lucide-react";

interface DashboardEmptyCardProps {
  heading: string;
  title: string;
  description: string;
}

export function DashboardEmptyCard({
  heading,
  title,
  description,
}: DashboardEmptyCardProps) {
  return (
    <section className="border-border bg-card rounded-2xl border p-4 sm:p-6">
      <h2 className="text-foreground text-base font-medium">{heading}</h2>
      <div className="bg-muted/40 mt-4 flex flex-col items-center rounded-xl px-4 py-14 text-center">
        <span className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-full">
          <CalendarOff className="size-5" />
        </span>
        <h3 className="text-foreground mt-4 text-lg font-medium">{title}</h3>
        <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-6">
          {description}
        </p>
      </div>
    </section>
  );
}
