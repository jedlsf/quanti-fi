import { QuantiFiError } from "../errors/quanti-fi-error.js";
import type { DateOnly } from "../types/financial.js";

/** Parses a YYYY-MM-DD date without local-time or timezone interpretation. */
export function parseDateOnly(value: string): DateOnly {
  if (typeof value !== "string" || value.length !== 10) {
    throw new QuantiFiError("INVALID_DATE", "Date must use exactly ten characters in YYYY-MM-DD format.");
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match)
    throw new QuantiFiError(
      "INVALID_DATE",
      "Date must use YYYY-MM-DD format.",
      {},
    );
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    throw new QuantiFiError(
      "INVALID_DATE",
      "Date is outside the supported calendar range.",
      { value },
    );
  }
  const candidate = new Date(0);
  candidate.setUTCHours(0, 0, 0, 0);
  candidate.setUTCFullYear(year, month - 1, day);
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    throw new QuantiFiError(
      "INVALID_DATE",
      "Date is not a valid calendar date.",
      { value },
    );
  }
  return value as DateOnly;
}

/** Compares two date-only values, returning -1, 0, or 1. */
export function compareDateOnly(left: DateOnly, right: DateOnly): -1 | 0 | 1 {
  const a = parseDateOnly(left);
  const b = parseDateOnly(right);
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Returns the signed number of calendar days from start to end. */
export function daysBetween(start: DateOnly, end: DateOnly): number {
  const a = parseDateOnly(start);
  const b = parseDateOnly(end);
  const toUtc = (date: DateOnly): number => {
    const [year, month, day] = date.split("-").map(Number);
    const value = new Date(0);
    value.setUTCHours(0, 0, 0, 0);
    value.setUTCFullYear(year, month - 1, day);
    return value.getTime();
  };
  return (toUtc(b) - toUtc(a)) / 86_400_000;
}

/** Adds a whole number of calendar days; negative offsets move backwards. */
export function addDays(date: DateOnly, amount: number): DateOnly {
  if (!Number.isSafeInteger(amount))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Day offset must be a safe integer.",
      { amount },
    );
  const [year, month, day] = parseDateOnly(date).split("-").map(Number);
  const result = new Date(0);
  result.setUTCHours(0, 0, 0, 0);
  result.setUTCFullYear(year, month - 1, day + amount);
  if (result.getUTCFullYear() < 1 || result.getUTCFullYear() > 9999) {
    throw new QuantiFiError(
      "INVALID_DATE",
      "Date arithmetic exceeded the supported year range.",
      { date, amount },
    );
  }
  return parseDateOnly(
    `${String(result.getUTCFullYear()).padStart(4, "0")}-${String(result.getUTCMonth() + 1).padStart(2, "0")}-${String(result.getUTCDate()).padStart(2, "0")}`,
  );
}

/** Returns true when the supplied date is the last day of its month. */
export function isLastDayOfMonth(date: DateOnly): boolean {
  const parsed = parseDateOnly(date);
  const year = Number(parsed.slice(0, 4));
  const month = Number(parsed.slice(5, 7));
  const day = Number(parsed.slice(8, 10));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthLength =
    month === 2 ? (leap ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31;
  return day === monthLength;
}
