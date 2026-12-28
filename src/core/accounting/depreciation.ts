import type { MajikMoney } from "@thezelijah/majik-money";
import {
  QuantiFiDecimal,
  type QuantiFiDecimalInstance,
} from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertPositive } from "../validation/numeric.js";
import { assertPeriod } from "../validation/period.js";
import type {
  DecliningBalanceInput,
  DoubleDecliningBalanceInput,
  IntangibleAmortizationInput,
  StraightLineDepreciationInput,
  SumOfYearsDigitsInput,
  UnitsOfProductionInput,
} from "./types.js";

function depreciableAmount(
  cost: MajikMoney,
  residual: MajikMoney,
): QuantiFiDecimalInstance {
  const currency = assertSameCurrency([cost, residual]);
  void currency;
  const costAmount = moneyToDecimal(cost);
  const residualAmount = moneyToDecimal(residual);
  if (costAmount.lt(0) || residualAmount.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Cost and residual value must be zero or greater.",
    );
  const amount = costAmount.minus(residualAmount);
  if (amount.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "residualValue must not exceed cost or opening carrying amount.",
    );
  return amount;
}

function capAtRemaining(
  amount: QuantiFiDecimalInstance,
  remaining: QuantiFiDecimalInstance,
): QuantiFiDecimalInstance {
  return amount.gt(remaining) ? remaining : amount;
}

/** Calculates one straight-line depreciation period. */
export function calculateStraightLineDepreciation(
  input: StraightLineDepreciationInput,
): MajikMoney {
  const basis = depreciableAmount(input.cost, input.residualValue);
  const life = assertPositive(input.usefulLife, "usefulLife");
  return decimalToMoney(basis.div(life), input.cost.currency.code);
}

/** Calculates one declining-balance period, capped at the residual value. */
export function calculateDecliningBalanceDepreciation(
  input: DecliningBalanceInput,
): MajikMoney {
  const basis = depreciableAmount(
    input.openingCarryingAmount,
    input.residualValue,
  );
  const rate = toDecimal(input.depreciationRate);
  if (rate.lt(0) || rate.gt(1))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "depreciationRate must be between zero and one.",
    );
  return decimalToMoney(
    capAtRemaining(
      moneyToDecimal(input.openingCarryingAmount).mul(rate),
      basis,
    ),
    input.openingCarryingAmount.currency.code,
  );
}

/** Calculates one double-declining-balance period. */
export function calculateDoubleDecliningBalanceDepreciation(
  input: DoubleDecliningBalanceInput,
): MajikMoney {
  const basis = depreciableAmount(
    input.openingCarryingAmount,
    input.residualValue,
  );
  const life = assertPositive(input.usefulLife, "usefulLife");
  const rate = new QuantiFiDecimal(2).div(life);
  const raw = moneyToDecimal(input.openingCarryingAmount).mul(rate);
  return decimalToMoney(
    capAtRemaining(raw, basis),
    input.openingCarryingAmount.currency.code,
  );
}

/** Calculates one sum-of-years-digits depreciation period. */
export function calculateSumOfYearsDigitsDepreciation(
  input: SumOfYearsDigitsInput,
): MajikMoney {
  const life = assertPeriod(input.usefulLife, { allowZero: false });
  const period = assertPeriod(input.period, { allowZero: false });
  if (period > life)
    throw new QuantiFiError(
      "INVALID_PERIOD",
      "period must not exceed usefulLife.",
    );
  const basis = depreciableAmount(input.cost, input.residualValue);
  const denominator = new QuantiFiDecimal(life).mul(life + 1).div(2);
  const remainingLife = life - period + 1;
  return decimalToMoney(
    basis.mul(remainingLife).div(denominator),
    input.cost.currency.code,
  );
}

/** Calculates one units-of-production depreciation period. */
export function calculateUnitsOfProductionDepreciation(
  input: UnitsOfProductionInput,
): MajikMoney {
  const basis = depreciableAmount(input.cost, input.residualValue);
  const actualUnits = toDecimal(input.unitsThisPeriod);
  const totalUnits = assertPositive(
    input.estimatedTotalUnits,
    "estimatedTotalUnits",
  );
  if (actualUnits.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "unitsThisPeriod must be zero or greater.",
    );
  const raw = basis.mul(actualUnits).div(totalUnits);
  return decimalToMoney(capAtRemaining(raw, basis), input.cost.currency.code);
}

/** Calculates one period of straight-line amortization for a finite-life intangible asset. */
export function calculateIntangibleAmortization(
  input: IntangibleAmortizationInput,
): MajikMoney {
  const basis = depreciableAmount(input.cost, input.residualValue);
  if (input.usefulLife === null)
    return decimalToMoney(0, input.cost.currency.code);
  const life = assertPositive(input.usefulLife, "usefulLife");
  return decimalToMoney(basis.div(life), input.cost.currency.code);
}
