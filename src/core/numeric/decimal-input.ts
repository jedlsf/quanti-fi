import {
  QuantiFiDecimal,
  type QuantiFiDecimalInstance,
} from "./decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import type { Decimal } from "decimal.js";

/** Accepted scalar inputs for QuantiFi decimal calculations. */
export type DecimalInput = Decimal.Value;

/**
 * Normalizes a decimal input into QuantiFi's isolated Decimal context.
 * @param value Number, decimal string, or decimal.js value to normalize.
 * @returns A finite Decimal using QuantiFi's precision and rounding policy.
 * @throws QuantiFiError When the input is invalid or not finite.
 */
export function toDecimal(value: DecimalInput): QuantiFiDecimalInstance {
  let result: QuantiFiDecimalInstance;
  try {
    result = new QuantiFiDecimal(value);
  } catch (cause) {
    throw new QuantiFiError(
      "INVALID_NUMBER",
      "Value is not a valid decimal input.",
      {},
      { cause },
    );
  }
  if (!result.isFinite()) {
    throw new QuantiFiError(
      "NON_FINITE_NUMBER",
      "Decimal input must be finite.",
      { value: String(value) },
    );
  }
  return result;
}
