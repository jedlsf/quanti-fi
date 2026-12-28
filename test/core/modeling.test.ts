import { describe, expect, it } from "vitest";
import { applyScenario, createAssumption, createFinancialPeriod, createForecast, createScenario } from "../../src/index.js";

describe("modelling primitives", () => {
  it("creates validated assumptions and financial periods", () => {
    expect(createAssumption({ id: "growth.rate", value: "0.1" }).value).toBe("0.1");
    expect(createFinancialPeriod({ index: 0, startDate: "2026-01-01", endDate: "2026-02-01" }).index).toBe(0);
  });
  it("keeps forecasts ordered and applies scenarios immutably", () => {
    expect(() => createForecast([{ period: 1, value: 10 }, { period: 0, value: 5 }])).toThrow();
    const base = { growth: "0.05", tax: "0.1" };
    const scenario = createScenario("downside", { growth: "0.02" });
    expect(applyScenario(base, scenario)).toEqual({ growth: "0.02", tax: "0.1" });
    expect(base.growth).toBe("0.05");
  });
});
