import { formatDistanceToNow } from "date-fns";

export function compactNumber(value: number | null | undefined) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(
    value ?? 0,
  );
}

export function percent(value: number | null | undefined) {
  const normalized = value == null ? 0 : value > 1 ? value / 100 : value;
  return new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 }).format(
    normalized,
  );
}

export function score(value: number | null | undefined) {
  return Math.round(value ?? 0).toString();
}

export function relativeDate(value: string | null | undefined) {
  if (!value) return "Not available";
  return formatDistanceToNow(new Date(value), { addSuffix: true });
}
