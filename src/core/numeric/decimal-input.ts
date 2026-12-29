import { Decimal } from "decimal.js";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "./decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

/** Accepted scalar inputs for QuantiFi decimal calculations. */
export type DecimalInput = Decimal.Value;

/** Maximum textual size accepted for one decimal scalar. */
export const MAX_DECIMAL_INPUT_LENGTH = 1_024;
/** Maximum absolute decimal exponent accepted at the public input boundary. */
export const MAX_DECIMAL_EXPONENT = 10_000;
const MAX_COEFFICIENT_GROUPS = Math.ceil(MAX_DECIMAL_INPUT_LENGTH / 14) + 1;
const nativeDecimalToString = Decimal.prototype.toString;

/**
 * Normalizes a decimal input into QuantiFi's isolated Decimal context.
 * The limit controls pathological representation size, not ordinary financial magnitude:
 * values in the quadrillions, quintillions, and far beyond remain valid.
 * @param value Number, decimal string, or decimal.js value to normalize.
 * @returns A finite Decimal using QuantiFi's precision and rounding policy.
 * @throws QuantiFiError When the input is invalid, non-finite, or exceeds resource bounds.
 */
export function toDecimal(value: DecimalInput): QuantiFiDecimalInstance {
  try {
    let normalized: string | number;
    if (typeof value === "string") {
      if (value.length > MAX_DECIMAL_INPUT_LENGTH) {
        throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Decimal input exceeds the supported text length.", {
          maximum: MAX_DECIMAL_INPUT_LENGTH,
        });
      }
      normalized = value;
    } else if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        throw new QuantiFiError("NON_FINITE_NUMBER", "Decimal input must be finite.");
      }
      normalized = value;
    } else if (Decimal.isDecimal(value)) {
      const decimal = value as Decimal;
      const digits = decimal.d;
      if (Array.isArray(digits) && digits.length > MAX_COEFFICIENT_GROUPS) {
        throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Decimal instance contains too many coefficient digits.", {
          maximumCharacters: MAX_DECIMAL_INPUT_LENGTH,
        });
      }
      if (typeof decimal.e === "number" && Math.abs(decimal.e) > MAX_DECIMAL_EXPONENT) {
        throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Decimal instance exponent exceeds the supported range.", {
          maximumAbsoluteExponent: MAX_DECIMAL_EXPONENT,
        });
      }
      normalized = nativeDecimalToString.call(decimal);
      if (normalized.length > MAX_DECIMAL_INPUT_LENGTH) {
        throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Decimal instance representation exceeds the supported text length.", {
          maximum: MAX_DECIMAL_INPUT_LENGTH,
        });
      }
    } else {
      throw new QuantiFiError("INVALID_NUMBER", "Value is not a supported decimal input.");
    }

    const result = new QuantiFiDecimal(normalized);
    if (!result.isFinite()) {
      throw new QuantiFiError("NON_FINITE_NUMBER", "Decimal input must be finite.");
    }
    if (Math.abs(result.e) > MAX_DECIMAL_EXPONENT) {
      throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Decimal input exponent exceeds the supported range.", {
        maximumAbsoluteExponent: MAX_DECIMAL_EXPONENT,
      });
    }
    return result;
  } catch (cause) {
    if (cause instanceof QuantiFiError) throw cause;
    throw new QuantiFiError("INVALID_NUMBER", "Value is not a valid decimal input.", {}, { cause });
  }
}
