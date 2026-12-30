import type { OperatingDay } from "~/features/pharmacy/types";

export function formatTime(value: string): string {
  const [hour = 0, minute = 0] = value.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

export function openingStatus(hours: OperatingDay[], now = new Date()): string {
  const name = now.toLocaleDateString("en", { weekday: "long" });
  const today = hours.find((item) => item.day === name);
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (!today?.open || time >= today.to) return "Closed now";
  if (time < today.from) return `Opens ${formatTime(today.from)}`;
  return `Open now · Closes ${formatTime(today.to)}`;
}
