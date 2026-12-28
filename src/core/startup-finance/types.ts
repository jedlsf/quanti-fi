import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";

/** One explicit cash-flow observation for a startup reporting/forecast period. */
export interface StartupCashFlowPeriodInput {
  /** Positive, one-based period index; the caller defines the period duration. */
  readonly period: number;
  /** Cash receipts during the period; excludes financing unless explicitly included. */
  readonly cashInflows: readonly MajikMoney[];
  /** Cash payments during the period; caller chooses whether capex, taxes, debt service, and one-offs are included. */
  readonly cashOutflows: readonly MajikMoney[];
}

/** Inputs for gross cash burn. */
export interface GrossBurnInput {
  readonly cashOutflows: readonly MajikMoney[];
}

/** Inputs for net cash burn. */
export interface NetBurnInput {
  readonly cashOutflows: readonly MajikMoney[];
  readonly cashInflows: readonly MajikMoney[];
}

/** Historical or projected period observations used to average cash burn. */
export interface AverageBurnInput {
  readonly periods: readonly StartupCashFlowPeriodInput[];
}

/** Average and total gross/net burn over equally weighted caller-supplied periods. */
export interface AverageBurnResult {
  readonly periodCount: number;
  readonly totalGrossBurn: MajikMoney;
  readonly totalNetBurn: MajikMoney;
  readonly averageGrossBurn: MajikMoney;
  readonly averageNetBurn: MajikMoney;
}

/** Inputs for a constant-burn runway approximation. */
export interface ConstantBurnRunwayInput {
  readonly cashBalance: MajikMoney;
  readonly minimumCashReserve: MajikMoney;
  /** Average monthly net burn; positive means cash is being consumed. */
  readonly averageMonthlyNetBurn: MajikMoney;
}

/** Constant-burn runway result; null runway means no finite burn-based estimate. */
export interface ConstantBurnRunwayResult {
  readonly availableCash: MajikMoney;
  readonly averageMonthlyNetBurn: MajikMoney;
  readonly runwayMonths: import("../numeric/decimal-context.js").QuantiFiDecimalInstance | null;
  readonly status: "finite" | "no-net-burn" | "cash-generative";
}

/** Inputs for a cash roll-forward forecast. */
export interface StartupCashFlowForecastInput {
  readonly startingCash: MajikMoney;
  readonly minimumCashReserve: MajikMoney;
  readonly periods: readonly StartupCashFlowPeriodInput[];
}

/** One reconciled period in a startup cash forecast. */
export interface StartupCashFlowForecastPoint {
  readonly period: number;
  readonly openingCash: MajikMoney;
  readonly cashInflows: MajikMoney;
  readonly cashOutflows: MajikMoney;
  readonly netCashFlow: MajikMoney;
  readonly endingCash: MajikMoney;
  readonly reserveShortfall: MajikMoney;
}

/** Period-by-period cash forecast and reserve-breach metadata. */
export interface StartupCashFlowForecastResult {
  readonly startingCash: MajikMoney;
  readonly minimumCashReserve: MajikMoney;
  readonly points: readonly StartupCashFlowForecastPoint[];
  readonly minimumProjectedCash: MajikMoney;
  readonly requiredFunding: MajikMoney;
  readonly firstReserveBreachPeriod: number | null;
}

/** Inputs for a time-varying runway calculation using projected cash balances. */
export interface TimeVaryingRunwayInput extends StartupCashFlowForecastInput {}

/** Time-varying runway as completed forecast periods before the first reserve breach. */
export interface TimeVaryingRunwayResult {
  readonly runwayPeriods: number | null;
  readonly firstReserveBreachPeriod: number | null;
  readonly status: "breached" | "within-horizon";
  readonly forecast: StartupCashFlowForecastResult;
}

/** Inputs for sizing the funding needed to preserve a minimum reserve. */
export interface FundingRequirementInput extends StartupCashFlowForecastInput {}

/** Maximum additional cash required at any forecast point to preserve the reserve. */
export interface FundingRequirementResult {
  readonly requiredFunding: MajikMoney;
  readonly minimumProjectedCash: MajikMoney;
  readonly firstReserveBreachPeriod: number | null;
  readonly forecast: StartupCashFlowForecastResult;
}

/** Simple priced equity funding-round inputs; excludes convertibles and pool changes. */
export interface FundingRoundInput {
  readonly preMoneyValuation: MajikMoney;
  readonly investmentAmount: MajikMoney;
}

/** Pre-/post-money valuation and simple new-investor dilution result. */
export interface FundingRoundResult {
  readonly preMoneyValuation: MajikMoney;
  readonly investmentAmount: MajikMoney;
  readonly postMoneyValuation: MajikMoney;
  readonly newInvestorOwnership: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly existingShareholdersOwnership: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
}

/** One existing holder in a simple fully diluted capitalization table. */
export interface ExistingShareholderInput {
  readonly id: string;
  readonly shares: DecimalInput;
}

/** Inputs for a pro forma priced-round cap table. */
export interface ProFormaCapTableInput extends FundingRoundInput {
  readonly shareholders: readonly ExistingShareholderInput[];
}

/** One holder's pre- and post-round ownership in the pro forma cap table. */
export interface ProFormaCapTableEntry {
  readonly id: string;
  readonly sharesBefore: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly sharesAfter: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly ownershipBefore: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly ownershipAfter: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
}

/** Pro forma simple priced-round cap table with new investor issuance. */
export interface ProFormaCapTableResult {
  readonly pricePerShare: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly existingFullyDilutedShares: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly newInvestorShares: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly postMoneyFullyDilutedShares: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly newInvestorOwnership: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly postMoneyValuation: MajikMoney;
  readonly entries: readonly ProFormaCapTableEntry[];
}
