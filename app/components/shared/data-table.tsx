import type { ReactNode } from "react";
import { Empty } from "~/components/ui/empty";
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils/helpers";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  isError?: boolean;
  emptyMessage?: string;
}

/** A table from `md` up; each row becomes a labelled card on phones. */
export function DataTable<T>({
  label,
  columns,
  rows,
  rowKey,
  isLoading,
  isError,
  emptyMessage = "Nothing to show yet.",
}: DataTableProps<T>) {
  if (isLoading)
    return (
      <div className="space-y-3 p-4" aria-busy="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    );

  if (isError || rows.length === 0)
    return (
      <Empty className="py-12">
        <p className="text-muted-foreground text-sm">
          {isError
            ? "We couldn't load this list. Refresh the page to try again."
            : emptyMessage}
        </p>
      </Empty>
    );

  return (
    <table
      role="table"
      aria-label={label}
      className="block w-full text-left text-sm md:table"
    >
      <thead role="rowgroup" className="hidden md:table-header-group">
        <tr role="row" className="border-border bg-muted/50 border-b">
          {columns.map((column) => (
            <th
              key={column.header}
              role="columnheader"
              className={cn(
                "text-muted-foreground px-4 py-3 text-xs font-semibold uppercase",
                column.className
              )}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody
        role="rowgroup"
        className="divide-border block divide-y md:table-row-group"
      >
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            role="row"
            className="hover:bg-muted/30 block space-y-2 p-4 md:table-row md:p-0"
          >
            {columns.map((column) => (
              <td
                key={column.header}
                role="cell"
                className={cn(
                  "flex items-center justify-between gap-4 md:table-cell md:px-4 md:py-3",
                  column.className
                )}
              >
                <span className="text-muted-foreground shrink-0 text-xs md:hidden">
                  {column.header}
                </span>
                <span className="min-w-0 text-right break-words md:text-left">
                  {column.cell(row)}
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
