import { MajikMoney } from "@thezelijah/majik-money";
import type { Decimal } from "decimal.js";
import { toDecimal, type DecimalInput } from "./decimal-input.js";
import { QuantiFiDecimal } from "./decimal-context.js";

/**
 * Converts MajikMoney into QuantiFi Decimal major units without a JavaScript number round-trip.
 * @param value Currency-bearing amount to convert.
 * @returns Exact major-unit value in QuantiFi's isolated Decimal context.
 */
export function moneyToDecimal(
  value: MajikMoney,
): InstanceType<typeof QuantiFiDecimal> {
  if (!(value instanceof MajikMoney)) {
    throw new TypeError("moneyToDecimal expects a MajikMoney instance.");
  }
  return toDecimal(value.toMajorDecimal().toString());
}

/**
 * Converts a decimal major-unit amount to MajikMoney at the currency output boundary.
 * Rounding is delegated to MajikMoney and defaults to half-even.
 * @param value Exact major-unit amount.
 * @param currencyCode Supported ISO 4217 currency code.
 * @param rounding decimal.js rounding mode.
 * @returns Currency-aware, minor-unit-rounded MajikMoney value.
 */
export function decimalToMoney(
  value: DecimalInput,
  currencyCode: string,
  rounding: Decimal.Rounding = QuantiFiDecimal.ROUND_HALF_EVEN,
): MajikMoney {
  const amount = toDecimal(value);
  return MajikMoney.fromMajor(amount.toString(), currencyCode, rounding);
}
