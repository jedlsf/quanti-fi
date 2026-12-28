import { describe, expect, it } from "vitest";
import { addDays, daysBetween, parseDateOnly, yearFraction } from "../../src/index.js";

describe("financial dates", () => {
  it("validates dates and performs UTC-safe leap-day arithmetic", () => {
    const leap = parseDateOnly("2024-02-28");
    expect(addDays(leap, 1)).toBe("2024-02-29");
    expect(daysBetween(leap, parseDateOnly("2024-03-01"))).toBe(2);
    expect(() => parseDateOnly("2025-02-29")).toThrow();
  });
  it("applies explicit day-count conventions", () => {
    const start = parseDateOnly("2024-01-01");
    const end = parseDateOnly("2025-01-01");
    expect(yearFraction(start, end, "ACT/ACT-ISDA").toString()).toBe("1");
    expect(yearFraction(start, end, "ACT/360").toFixed(8)).toBe("1.01666667");
  });
});
