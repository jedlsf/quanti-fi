import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertPositive } from "../validation/numeric.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

function positiveInteger(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      `${field} must be a positive safe integer.`,
      { field, value },
    );
  }
  return value;
}

/** Converts a nominal annual rate to an effective annual rate. Rates use decimal fractions. */
export function nominalToEffectiveAnnual(
  nominalRate: DecimalInput,
  compoundsPerYear: number,
): QuantiFiDecimalInstance {
  const periods = positiveInteger(compoundsPerYear, "compoundsPerYear");
  const nominal = toDecimal(nominalRate);
  const periodicBase = new QuantiFiDecimal(1).add(nominal.div(periods));
  if (!periodicBase.isPositive()) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Nominal rate produces a non-positive periodic accumulation factor.",
    );
  }
  return periodicBase.pow(periods).minus(1);
}

/** Converts an effective annual rate to an equivalent nominal annual rate for a frequency. */
export function effectiveToNominalAnnual(
  effectiveRate: DecimalInput,
  compoundsPerYear: number,
): QuantiFiDecimalInstance {
  const periods = positiveInteger(compoundsPerYear, "compoundsPerYear");
  const base = new QuantiFiDecimal(1).add(toDecimal(effectiveRate));
  if (!base.isPositive()) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Effective annual rate must be greater than -1.",
    );
  }
  return base.pow(new QuantiFiDecimal(1).div(periods)).minus(1).mul(periods);
}

/** Converts an effective annual rate to an effective rate for one period. */
export function effectiveAnnualToPeriodic(
  effectiveRate: DecimalInput,
  periodsPerYear: number,
): QuantiFiDecimalInstance {
  const periods = positiveInteger(periodsPerYear, "periodsPerYear");
  const base = new QuantiFiDecimal(1).add(toDecimal(effectiveRate));
  if (!base.isPositive()) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Effective annual rate must be greater than -1.",
    );
  }
  return base.pow(new QuantiFiDecimal(1).div(periods)).minus(1);
}

/** Converts a periodic effective rate to an effective annual rate. */
export function periodicToEffectiveAnnual(
  periodicRate: DecimalInput,
  periodsPerYear: number,
): QuantiFiDecimalInstance {
  const periods = positiveInteger(periodsPerYear, "periodsPerYear");
  const base = new QuantiFiDecimal(1).add(toDecimal(periodicRate));
  if (!base.gt(0)) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Periodic rate must be greater than -1.",
    );
  }
  return base.pow(periods).minus(1);
}

/** Converts a continuously compounded annual rate to an effective annual rate. */
export function continuousToEffectiveAnnual(
  continuousRate: DecimalInput,
): QuantiFiDecimalInstance {
  return toDecimal(continuousRate).exp().minus(1);
}

/** Converts an effective annual rate to its equivalent continuously compounded rate. */
export function effectiveAnnualToContinuous(
  effectiveRate: DecimalInput,
): QuantiFiDecimalInstance {
  const base = assertPositive(
    new QuantiFiDecimal(1).add(toDecimal(effectiveRate)),
    "1 + effectiveRate",
  );
  return base.ln();
}

/**
 * Converts an effective periodic rate to a nominal annual rate using a stated frequency.
 * Formula: nominal annual rate = periodic rate × periods per year.
 * @param periodicRate Effective periodic rate as a decimal fraction.
 * @param periodsPerYear Number of periods in one year; must be a positive safe integer.
 * @returns Nominal annual rate as a decimal fraction.
 */
export function periodicToNominalAnnual(
  periodicRate: DecimalInput,
  periodsPerYear: number,
): QuantiFiDecimalInstance {
  const periods = positiveInteger(periodsPerYear, "periodsPerYear");
  const rate = toDecimal(periodicRate);
  if (!new QuantiFiDecimal(1).add(rate).gt(0)) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Periodic rate must be greater than -1.",
    );
  }
  return rate.mul(periods);
}
