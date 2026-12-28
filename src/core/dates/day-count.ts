import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import {
  daysBetween,
  isLastDayOfMonth,
  parseDateOnly,
} from "./financial-date.js";
import type { DateOnly, DayCountConvention } from "../types/financial.js";

function parts(date: DateOnly): { year: number; month: number; day: number } {
  const parsed = parseDateOnly(date);
  return {
    year: Number(parsed.slice(0, 4)),
    month: Number(parsed.slice(5, 7)),
    day: Number(parsed.slice(8, 10)),
  };
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/**
 * Computes the signed year fraction between two dates under an explicit convention.
 * ACT/ACT-ISDA splits the interval at calendar-year boundaries. Thirty-day conventions
 * follow their named US or European adjustment rules.
 * @param start Accrual start date.
 * @param end Accrual end date.
 * @param convention Day-count convention.
 * @returns Year fraction as a QuantiFi Decimal.
 */
export function yearFraction(
  start: DateOnly,
  end: DateOnly,
  convention: DayCountConvention,
): InstanceType<typeof QuantiFiDecimal> {
  parseDateOnly(start);
  parseDateOnly(end);
  if (start === end) return new QuantiFiDecimal(0);
  if (start > end) return yearFraction(end, start, convention).neg();
  if (convention === "ACT/360")
    return new QuantiFiDecimal(daysBetween(start, end)).div(360);
  if (convention === "ACT/365F")
    return new QuantiFiDecimal(daysBetween(start, end)).div(365);
  if (convention === "ACT/ACT-ISDA") {
    let cursor = start;
    let total = new QuantiFiDecimal(0);
    while (cursor < end) {
      const year = parts(cursor).year;
      const segmentEnd =
        year === 9999
          ? end
          : parseDateOnly(`${String(year + 1).padStart(4, "0")}-01-01`) < end
            ? parseDateOnly(`${String(year + 1).padStart(4, "0")}-01-01`)
            : end;
      total = total.add(
        new QuantiFiDecimal(daysBetween(cursor, segmentEnd)).div(
          isLeapYear(year) ? 366 : 365,
        ),
      );
      cursor = segmentEnd;
    }
    return total;
  }
  const a = parts(start);
  const b = parts(end);
  let d1 = a.day;
  let d2 = b.day;
  if (convention === "30E/360") {
    d1 = Math.min(d1, 30);
    d2 = Math.min(d2, 30);
  } else if (convention === "30/360-US") {
    const startLastFebruary = a.month === 2 && isLastDayOfMonth(start);
    const endLastFebruary = b.month === 2 && isLastDayOfMonth(end);
    if (startLastFebruary) d1 = 30;
    if (endLastFebruary && startLastFebruary) d2 = 30;
    if (d1 === 31) d1 = 30;
    if (d2 === 31 && d1 >= 30) d2 = 30;
  } else {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Unsupported day-count convention.",
      { convention },
    );
  }
  const days360 =
    360 * (b.year - a.year) + 30 * (b.month - a.month) + (d2 - d1);
  return new QuantiFiDecimal(days360).div(360);
}
