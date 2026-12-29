import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertArrayLength, MAX_COLLECTION_LENGTH } from "../validation/resource-limits.js";
import { assertNonNegativeMoney, sumMoney } from "../financial/money-calculations.js";
import type {
  AverageBurnInput, AverageBurnResult, ConstantBurnRunwayInput, ConstantBurnRunwayResult,
  FundingRequirementInput, FundingRequirementResult, FundingRoundInput, FundingRoundResult,
  GrossBurnInput, NetBurnInput, ProFormaCapTableInput, ProFormaCapTableResult,
  StartupCashFlowForecastInput, StartupCashFlowForecastPoint, StartupCashFlowForecastResult,
  StartupCashFlowPeriodInput, TimeVaryingRunwayInput, TimeVaryingRunwayResult,
} from "./types.js";

/** Adds an optional collection of same-currency non-negative cash flows without rounding. */
function sumCashFlows(values: readonly MajikMoney[], anchor: MajikMoney, field: string): QuantiFiDecimalInstance {
  assertArrayLength(values, field, MAX_COLLECTION_LENGTH);
  if (values.length === 0) return new QuantiFiDecimal(0);
  assertSameCurrency([anchor, ...values]);
  return values.reduce((total, value, index) => total.add(assertNonNegativeMoney(value, field + "[" + index + "]")), new QuantiFiDecimal(0));
}

/** Validates a non-empty, chronological set of positive period indexes. */
function validatePeriods(periods: readonly StartupCashFlowPeriodInput[]): void {
  assertArrayLength(periods, "cash-flow periods", MAX_COLLECTION_LENGTH);
  if (periods.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one cash-flow period is required.");
  let previous = 0;
  let totalFlows = 0;
  for (const item of periods) {
    assertArrayLength(item.cashOutflows, "period cashOutflows", MAX_COLLECTION_LENGTH);
    assertArrayLength(item.cashInflows, "period cashInflows", MAX_COLLECTION_LENGTH);
    totalFlows += item.cashOutflows.length + item.cashInflows.length;
    if (totalFlows > MAX_COLLECTION_LENGTH) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Startup forecast contains too many cash-flow entries.", {
      maximum: MAX_COLLECTION_LENGTH, actual: totalFlows,
    });
    if (!Number.isSafeInteger(item.period) || item.period <= previous) {
      throw new QuantiFiError("INVALID_PERIOD", "Cash-flow period indexes must be positive, safe, and strictly increasing.", { period: item.period });
    }
    previous = item.period;
  }
}

/** Ensures a money value is strictly positive. */
function positiveMoney(value: MajikMoney, field: string): QuantiFiDecimalInstance {
  const amount = moneyToDecimal(value);
  if (!amount.gt(0)) throw new QuantiFiError(amount.isZero() ? "DIVISION_BY_ZERO" : "INVALID_ARGUMENT", field + " must be greater than zero.", { field });
  return amount;
}

/** Startup cash burn, liquidity runway, funding need, and simple priced-round calculations. */
export class StartupFinance {
  /**
   * Calculates gross cash burn as caller-selected cash outflows for one period.
   * Formula ID: START.BURN.GROSS. Source: S27.
   * @param input Cash outflows; financing and non-operating items are included only when supplied.
   * @returns Non-negative gross cash outflow in the source currency.
   */
  public static grossBurn(input: GrossBurnInput): MajikMoney {
    assertArrayLength(input.cashOutflows, "cashOutflows", MAX_COLLECTION_LENGTH);
    const total = sumMoney(input.cashOutflows, "cashOutflows");
    input.cashOutflows.forEach((value, index) => assertNonNegativeMoney(value, "cashOutflows[" + index + "]"));
    return decimalToMoney(total.amount, total.currency);
  }

  /**
   * Calculates net burn as cash outflows less cash inflows; negative values mean net cash generation.
   * Formula ID: START.BURN.NET. Source: S27.
   * @param input Same-currency cash receipts and payments for one period.
   * @returns Net cash consumption; a negative amount indicates net positive cash flow.
   */
  public static netBurn(input: NetBurnInput): MajikMoney {
    assertArrayLength(input.cashOutflows, "cashOutflows", MAX_COLLECTION_LENGTH);
    assertArrayLength(input.cashInflows, "cashInflows", MAX_COLLECTION_LENGTH);
    const count = input.cashOutflows.length + input.cashInflows.length;
    if (count > MAX_COLLECTION_LENGTH) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Net burn input contains too many cash-flow entries.", {
      maximum: MAX_COLLECTION_LENGTH, actual: count,
    });
    const values = [...input.cashOutflows, ...input.cashInflows];
    if (values.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one cash flow is required.");
    const currency = assertSameCurrency(values);
    const anchor = values[0];
    const outflows = sumCashFlows(input.cashOutflows, anchor, "cashOutflows");
    const inflows = sumCashFlows(input.cashInflows, anchor, "cashInflows");
    return decimalToMoney(outflows.minus(inflows), currency);
  }

  /**
   * Calculates average gross and net burn over equally weighted historical or forecast periods.
   * Formula ID: START.BURN.AVERAGE. Source: S27.
   * @param input Chronological cash-flow observations; each observation is treated as one equal-duration period.
   * @returns Total and per-period average gross/net cash burn.
   */
  public static averageBurn(input: AverageBurnInput): AverageBurnResult {
    validatePeriods(input.periods);
    const all = input.periods.flatMap((period) => [...period.cashOutflows, ...period.cashInflows]);
    if (all.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "Burn analysis requires at least one cash flow.");
    const currency = assertSameCurrency(all);
    const anchor = all[0];
    let gross = new QuantiFiDecimal(0);
    let net = new QuantiFiDecimal(0);
    for (const [index, period] of input.periods.entries()) {
      const outflows = sumCashFlows(period.cashOutflows, anchor, "periods[" + index + "].cashOutflows");
      const inflows = sumCashFlows(period.cashInflows, anchor, "periods[" + index + "].cashInflows");
      gross = gross.add(outflows);
      net = net.add(outflows.minus(inflows));
    }
    const count = new QuantiFiDecimal(input.periods.length);
    return Object.freeze({
      periodCount: input.periods.length,
      totalGrossBurn: decimalToMoney(gross, currency),
      totalNetBurn: decimalToMoney(net, currency),
      averageGrossBurn: decimalToMoney(gross.div(count), currency),
      averageNetBurn: decimalToMoney(net.div(count), currency),
    });
  }

  /**
   * Estimates runway when available cash and average monthly net burn are held constant.
   * Formula ID: START.RUNWAY.CONSTANT_BURN. Source: S27.
   * @param input Cash, minimum reserve, and average monthly net burn in one currency.
   * @returns Finite months when burn is positive; otherwise a null ratio with an explicit status.
   */
  public static constantBurnRunway(input: ConstantBurnRunwayInput): ConstantBurnRunwayResult {
    assertSameCurrency([input.cashBalance, input.minimumCashReserve, input.averageMonthlyNetBurn]);
    const cash = assertNonNegativeMoney(input.cashBalance, "cashBalance");
    const reserve = assertNonNegativeMoney(input.minimumCashReserve, "minimumCashReserve");
    const burn = moneyToDecimal(input.averageMonthlyNetBurn);
    if (reserve.gt(cash)) throw new QuantiFiError("INVALID_ARGUMENT", "minimumCashReserve cannot exceed cashBalance.");
    const available = cash.minus(reserve);
    if (burn.lt(0)) return Object.freeze({ availableCash: decimalToMoney(available, input.cashBalance.currency.code), averageMonthlyNetBurn: input.averageMonthlyNetBurn, runwayMonths: null, status: "cash-generative" });
    if (burn.isZero()) return Object.freeze({ availableCash: decimalToMoney(available, input.cashBalance.currency.code), averageMonthlyNetBurn: input.averageMonthlyNetBurn, runwayMonths: null, status: "no-net-burn" });
    return Object.freeze({ availableCash: decimalToMoney(available, input.cashBalance.currency.code), averageMonthlyNetBurn: input.averageMonthlyNetBurn, runwayMonths: available.div(burn), status: "finite" });
  }

  /**
   * Rolls explicit period cash inflows/outflows forward and finds the maximum reserve shortfall.
   * Formula ID: START.FORECAST.CASH. Source: S27.
   * @param input Opening cash, caller-selected minimum reserve, and chronologically indexed periods.
   * @returns Immutable period balances, minimum cash, funding need, and first reserve breach.
   */
  public static cashFlowForecast(input: StartupCashFlowForecastInput): StartupCashFlowForecastResult {
    validatePeriods(input.periods);
    assertSameCurrency([input.startingCash, input.minimumCashReserve]);
    assertNonNegativeMoney(input.startingCash, "startingCash");
    const reserve = assertNonNegativeMoney(input.minimumCashReserve, "minimumCashReserve");
    const all = input.periods.flatMap((period) => [...period.cashInflows, ...period.cashOutflows]);
    if (all.length > 0) assertSameCurrency([input.startingCash, ...all]);
    let balance = moneyToDecimal(input.startingCash);
    let minimum = balance;
    let maximumShortfall = reserve.minus(balance).gt(0) ? reserve.minus(balance) : new QuantiFiDecimal(0);
    let firstBreach = maximumShortfall.gt(0) ? 0 : null as number | null;
    const points: StartupCashFlowForecastPoint[] = [];
    for (const [index, period] of input.periods.entries()) {
      const inflows = sumCashFlows(period.cashInflows, input.startingCash, "periods[" + index + "].cashInflows");
      const outflows = sumCashFlows(period.cashOutflows, input.startingCash, "periods[" + index + "].cashOutflows");
      const opening = balance;
      const net = inflows.minus(outflows);
      balance = balance.add(net);
      if (balance.lt(minimum)) minimum = balance;
      const shortfall = reserve.minus(balance).gt(0) ? reserve.minus(balance) : new QuantiFiDecimal(0);
      if (shortfall.gt(maximumShortfall)) maximumShortfall = shortfall;
      if (firstBreach === null && shortfall.gt(0)) firstBreach = period.period;
      points.push(Object.freeze({
        period: period.period,
        openingCash: decimalToMoney(opening, input.startingCash.currency.code),
        cashInflows: decimalToMoney(inflows, input.startingCash.currency.code),
        cashOutflows: decimalToMoney(outflows, input.startingCash.currency.code),
        netCashFlow: decimalToMoney(net, input.startingCash.currency.code),
        endingCash: decimalToMoney(balance, input.startingCash.currency.code),
        reserveShortfall: decimalToMoney(shortfall, input.startingCash.currency.code),
      }));
    }
    return Object.freeze({
      startingCash: input.startingCash,
      minimumCashReserve: input.minimumCashReserve,
      points: Object.freeze(points),
      minimumProjectedCash: decimalToMoney(minimum, input.startingCash.currency.code),
      requiredFunding: decimalToMoney(maximumShortfall, input.startingCash.currency.code),
      firstReserveBreachPeriod: firstBreach,
    });
  }

  /**
   * Finds the first forecast period ending below the reserve threshold.
   * Formula ID: START.RUNWAY.FORECAST. Source: S27.
   * @param input Opening cash, reserve, and explicit forecast periods.
   * @returns Completed periods before the first reserve breach, or null when none occurs in-horizon.
   */
  public static timeVaryingRunway(input: TimeVaryingRunwayInput): TimeVaryingRunwayResult {
    const forecast = StartupFinance.cashFlowForecast(input);
    const first = forecast.points.findIndex((point) => moneyToDecimal(point.reserveShortfall).gt(0));
    if (moneyToDecimal(input.startingCash).lt(moneyToDecimal(input.minimumCashReserve))) {
      return Object.freeze({ runwayPeriods: 0, firstReserveBreachPeriod: 0, status: "breached", forecast });
    }
    if (first < 0) return Object.freeze({ runwayPeriods: null, firstReserveBreachPeriod: null, status: "within-horizon", forecast });
    return Object.freeze({
      runwayPeriods: first,
      firstReserveBreachPeriod: forecast.points[first].period,
      status: "breached",
      forecast,
    });
  }

  /**
   * Returns the maximum external funding required to keep every forecast balance at or above reserve.
   * Formula ID: START.FUNDING.REQUIREMENT. Source: S27.
   * @param input Cash forecast, starting cash, and minimum reserve.
   * @returns Maximum cumulative reserve shortfall across the forecast horizon.
   */
  public static fundingRequirement(input: FundingRequirementInput): FundingRequirementResult {
    const forecast = StartupFinance.cashFlowForecast(input);
    return Object.freeze({
      requiredFunding: forecast.requiredFunding,
      minimumProjectedCash: forecast.minimumProjectedCash,
      firstReserveBreachPeriod: forecast.firstReserveBreachPeriod,
      forecast,
    });
  }

  /**
   * Calculates a simple priced-equity round without options, convertibles, or pool changes.
   * Formula ID: START.ROUND.DILUTION.SIMPLE. Sources: S27, S28.
   * @param input Pre-money valuation and new cash investment in one currency.
   * @returns Post-money valuation and simple investor/existing-holder ownership fractions.
   */
  public static fundingRound(input: FundingRoundInput): FundingRoundResult {
    assertSameCurrency([input.preMoneyValuation, input.investmentAmount]);
    const pre = positiveMoney(input.preMoneyValuation, "preMoneyValuation");
    const investment = positiveMoney(input.investmentAmount, "investmentAmount");
    const post = pre.add(investment);
    return Object.freeze({
      preMoneyValuation: input.preMoneyValuation,
      investmentAmount: input.investmentAmount,
      postMoneyValuation: decimalToMoney(post, input.preMoneyValuation.currency.code),
      newInvestorOwnership: investment.div(post),
      existingShareholdersOwnership: pre.div(post),
    });
  }

  /**
   * Produces a simple pro forma fully diluted cap table for a priced equity round.
   * Formula ID: START.ROUND.CAP_TABLE.SIMPLE. Source: S28.
   * @param input Pre-money valuation, investment, and existing holder share counts.
   * @returns Price per share, new issuance, and ownership before/after the financing.
   * @remarks Does not model options, warrants, SAFEs, convertible notes, preferences, or pool top-ups.
   */
  public static proFormaCapTable(input: ProFormaCapTableInput): ProFormaCapTableResult {
    assertSameCurrency([input.preMoneyValuation, input.investmentAmount]);
    const preMoney = positiveMoney(input.preMoneyValuation, "preMoneyValuation");
    const investment = positiveMoney(input.investmentAmount, "investmentAmount");
    assertArrayLength(input.shareholders, "shareholders", MAX_COLLECTION_LENGTH);
    if (input.shareholders.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one existing shareholder is required.");
    const ids = new Set<string>();
    const holders = input.shareholders.map((holder) => {
      if (typeof holder.id !== "string" || holder.id.trim().length === 0 || ids.has(holder.id)) throw new QuantiFiError("INVALID_ARGUMENT", "Shareholder identifiers must be non-empty and unique.", { id: holder.id });
      ids.add(holder.id);
      const shares = toDecimal(holder.shares);
      if (!shares.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Share counts must be greater than zero.", { id: holder.id });
      return { id: holder.id, shares };
    });
    const existingShares = holders.reduce((sum, holder) => sum.add(holder.shares), new QuantiFiDecimal(0));
    const pricePerShare = preMoney.div(existingShares);
    const newShares = investment.div(pricePerShare);
    const postShares = existingShares.add(newShares);
    const entries = holders.map((holder) => Object.freeze({
      id: holder.id,
      sharesBefore: holder.shares,
      sharesAfter: holder.shares,
      ownershipBefore: holder.shares.div(existingShares),
      ownershipAfter: holder.shares.div(postShares),
    }));
    const round = StartupFinance.fundingRound(input);
    return Object.freeze({
      pricePerShare,
      existingFullyDilutedShares: existingShares,
      newInvestorShares: newShares,
      postMoneyFullyDilutedShares: postShares,
      newInvestorOwnership: newShares.div(postShares),
      postMoneyValuation: round.postMoneyValuation,
      entries: Object.freeze(entries),
    });
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
