import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Scalar input accepted by QuantiFi numeric helpers. */
export type NumericInput = DecimalInput;
/** Exact scalar result returned by QuantiFi numeric helpers. */
export type NumericResult = QuantiFiDecimalInstance;
