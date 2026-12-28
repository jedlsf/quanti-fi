import { Decimal } from "decimal.js";

/**
 * QuantiFi's private Decimal constructor.
 *
 * It is cloned rather than configured in place so importing QuantiFi never changes
 * decimal.js global precision or rounding settings.
 */
export const QuantiFiDecimal = Decimal.clone({
  precision: 100,
  rounding: Decimal.ROUND_HALF_EVEN,
  toExpNeg: -20,
  toExpPos: 50,
});

/** Instance type produced by the isolated QuantiFi Decimal constructor. */
export type QuantiFiDecimalInstance = InstanceType<typeof QuantiFiDecimal>;
