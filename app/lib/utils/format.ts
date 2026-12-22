import { format, isToday, isYesterday } from "date-fns";

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function formatCompactNaira(amount: number): string {
  const value = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
  return `₦${value}`;
}

export function getGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

export function formatDay(value: string): string {
  const date = new Date(value);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d, yyyy");
}

export function formatDateTime(value: string): string {
  return format(new Date(value), "d MMM yyyy, h:mm a");
}

export function downloadCsv(name: string, rows: string[][]): void {
  // A leading =, +, - or @ would run as a formula in spreadsheet apps.
  const escape = (value: string) =>
    `"${value.replace(/^([=+\-@])/, "'$1").replaceAll('"', '""')}"`;
  const csv = rows.map((row) => row.map(escape).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
