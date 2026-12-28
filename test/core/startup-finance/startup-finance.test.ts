import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { StartupFinance } from "../../../src/core/startup-finance/startup-finance.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("StartupFinance burn and runway", () => {
  it("calculates gross/net burn and average burn over explicit periods", () => {
    expect(StartupFinance.grossBurn({ cashOutflows: [money("500"), money("250")] }).toMajorDecimal().toString()).toBe("750");
    expect(StartupFinance.netBurn({ cashOutflows: [money("500")], cashInflows: [money("100")] }).toMajorDecimal().toString()).toBe("400");
    const average = StartupFinance.averageBurn({ periods: [
      { period: 1, cashOutflows: [money("500")], cashInflows: [money("100")] },
      { period: 2, cashOutflows: [money("500")], cashInflows: [] },
    ] });
    expect(average.totalGrossBurn.toMajorDecimal().toString()).toBe("1000");
    expect(average.totalNetBurn.toMajorDecimal().toString()).toBe("900");
    expect(average.averageGrossBurn.toMajorDecimal().toString()).toBe("500");
    expect(average.averageNetBurn.toMajorDecimal().toString()).toBe("450");
  });

  it("returns a finite constant-burn runway and explicit non-finite statuses", () => {
    const result = StartupFinance.constantBurnRunway({
      cashBalance: money("1000"), minimumCashReserve: money("200"), averageMonthlyNetBurn: money("100"),
    });
    expect(result.availableCash.toMajorDecimal().toString()).toBe("800");
    expect(result.runwayMonths?.toString()).toBe("8");
    expect(result.status).toBe("finite");
    expect(StartupFinance.constantBurnRunway({
      cashBalance: money("1000"), minimumCashReserve: money("200"), averageMonthlyNetBurn: money("0"),
    }).status).toBe("no-net-burn");
    expect(StartupFinance.constantBurnRunway({
      cashBalance: money("1000"), minimumCashReserve: money("200"), averageMonthlyNetBurn: money("-10"),
    }).status).toBe("cash-generative");
    expectError(() => StartupFinance.constantBurnRunway({
      cashBalance: money("100"), minimumCashReserve: money("200"), averageMonthlyNetBurn: money("10"),
    }), "INVALID_ARGUMENT");
  });

  it("rolls cash forward and identifies time-varying reserve breach and funding need", () => {
    const input = {
      startingCash: money("1000"),
      minimumCashReserve: money("200"),
      periods: [
        { period: 1, cashInflows: [money("100")], cashOutflows: [money("500")] },
        { period: 2, cashInflows: [], cashOutflows: [money("500")] },
      ],
    };
    const forecast = StartupFinance.cashFlowForecast(input);
    expect(forecast.points[0].endingCash.toMajorDecimal().toString()).toBe("600");
    expect(forecast.points[1].endingCash.toMajorDecimal().toString()).toBe("100");
    expect(forecast.points[1].reserveShortfall.toMajorDecimal().toString()).toBe("100");
    expect(forecast.minimumProjectedCash.toMajorDecimal().toString()).toBe("100");
    expect(forecast.requiredFunding.toMajorDecimal().toString()).toBe("100");
    expect(forecast.firstReserveBreachPeriod).toBe(2);
    const runway = StartupFinance.timeVaryingRunway(input);
    expect(runway.runwayPeriods).toBe(1);
    expect(runway.firstReserveBreachPeriod).toBe(2);
    expect(runway.status).toBe("breached");
    expect(StartupFinance.fundingRequirement(input).requiredFunding.toMajorDecimal().toString()).toBe("100");
  });

  it("rejects mixed-currency forecasts and invalid period ordering", () => {
    expectError(() => StartupFinance.cashFlowForecast({
      startingCash: money("1000"), minimumCashReserve: money("100"),
      periods: [{ period: 1, cashInflows: [money("10", "EUR")], cashOutflows: [] }],
    }), "CURRENCY_MISMATCH");
    expectError(() => StartupFinance.cashFlowForecast({
      startingCash: money("1000"), minimumCashReserve: money("100"),
      periods: [{ period: 1, cashInflows: [], cashOutflows: [] }, { period: 1, cashInflows: [], cashOutflows: [] }],
    }), "INVALID_PERIOD");
  });
});

describe("StartupFinance funding and dilution", () => {
  it("calculates simple pre-money/post-money ownership", () => {
    const round = StartupFinance.fundingRound({ preMoneyValuation: money("1000000"), investmentAmount: money("250000") });
    expect(round.postMoneyValuation.toMajorDecimal().toString()).toBe("1250000");
    expect(round.newInvestorOwnership.toString()).toBe("0.2");
    expect(round.existingShareholdersOwnership.toString()).toBe("0.8");
  });

  it("builds a pro forma cap table using fully diluted existing shares", () => {
    const table = StartupFinance.proFormaCapTable({
      preMoneyValuation: money("1000000"),
      investmentAmount: money("250000"),
      shareholders: [{ id: "founders", shares: "800" }, { id: "option-pool", shares: "200" }],
    });
    expect(table.pricePerShare.toString()).toBe("1000");
    expect(table.newInvestorShares.toString()).toBe("250");
    expect(table.postMoneyFullyDilutedShares.toString()).toBe("1250");
    expect(table.newInvestorOwnership.toString()).toBe("0.2");
    expect(table.entries[0].ownershipAfter.toString()).toBe("0.64");
    expect(table.entries[1].ownershipAfter.toString()).toBe("0.16");
    expectError(() => StartupFinance.proFormaCapTable({
      preMoneyValuation: money("1000000"), investmentAmount: money("250000"),
      shareholders: [{ id: "same", shares: "10" }, { id: "same", shares: "20" }],
    }), "INVALID_ARGUMENT");
  });
});
