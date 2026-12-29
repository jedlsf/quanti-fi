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

Object.defineProperty(QuantiFiDecimal.prototype, "constructor", {
  configurable: true,
  enumerable: false,
  get: () => QuantiFiDecimal,
  set(this: object, constructor: typeof QuantiFiDecimal) {
    Object.defineProperty(this, "constructor", {
      configurable: true,
      enumerable: true,
      value: constructor,
      writable: true,
    });
  },
});

// The exported constructor is process-wide shared state. Freeze both its static
// configuration and prototype so downstream imports cannot alter QuantiFi math.
Object.freeze(QuantiFiDecimal.prototype);
Object.freeze(QuantiFiDecimal);

/** Instance type produced by the isolated QuantiFi Decimal constructor. */
export type QuantiFiDecimalInstance = InstanceType<typeof QuantiFiDecimal>;
