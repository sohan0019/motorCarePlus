import { CURRENCY_CODE, DEFAULT_LOCALE } from "@/lib/constants";

export function formatCurrency(amount: number | string | null | undefined) {
  const value = Number(amount ?? 0);
  return new Intl.NumberFormat(DEFAULT_LOCALE, {
    style: "currency",
    currency: CURRENCY_CODE,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    day: "numeric", month: "short", year: "numeric", ...options,
  }).format(date);
}

export function formatTime(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, { hour: "numeric", minute: "2-digit" }).format(date);
}

export function formatTk(amount: number | string | null | undefined) {
  const value = Number(amount ?? 0);
  const safe = Number.isFinite(value) ? value : 0;
  return `TK ${new Intl.NumberFormat(DEFAULT_LOCALE, { maximumFractionDigits: 2 }).format(safe)}`;
}
