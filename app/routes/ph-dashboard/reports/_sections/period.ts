export const DEFAULT_PERIOD = "30d";

const RANGE = /^(\d{4}-\d{2}-\d{2})_(\d{4}-\d{2}-\d{2})$/;

/** Accepts a preset or `from_to`; anything else falls back to 30 days. */
export function parsePeriod(value: string | null): string {
  if (!value) return DEFAULT_PERIOD;
  if (["today", "7d", "90d"].includes(value)) return value;
  const range = RANGE.exec(value);
  return range && range[1]! <= range[2]! ? value : DEFAULT_PERIOD;
}
