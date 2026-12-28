import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** SI base dimensions supported by the dimensional-analysis kernel. */
export type SIBaseDimension =
  | "length"
  | "mass"
  | "time"
  | "electricCurrent"
  | "thermodynamicTemperature"
  | "amountOfSubstance"
  | "luminousIntensity";

/** Integer powers of the SI base dimensions; omitted keys have exponent zero. */
export type UnitDimension = Readonly<Partial<Record<SIBaseDimension, number>>>;

/** Input for defining a linear or affine unit relative to its SI base representation. */
export interface UnitDefinitionInput {
  readonly id: string;
  readonly symbol: string;
  readonly dimension: UnitDimension;
  /** Multiplicative factor applied before adding offsetToBase. Must be positive. */
  readonly scaleToBase: DecimalInput;
  /** Optional additive offset applied after scaling, for affine units such as temperature. */
  readonly offsetToBase?: DecimalInput;
}

/** Normalized immutable unit definition with Decimal conversion coefficients. */
export interface UnitDefinition {
  readonly id: string;
  readonly symbol: string;
  readonly dimension: UnitDimension;
  readonly scaleToBase: QuantiFiDecimalInstance;
  readonly offsetToBase: QuantiFiDecimalInstance;
  readonly isAffine: boolean;
}

/** Input quantity with an explicit unit definition. */
export interface QuantityInput {
  readonly value: DecimalInput;
  readonly unit: UnitDefinition;
}

/** Immutable scalar quantity; its value is expressed in its attached unit. */
export interface Quantity {
  readonly value: QuantiFiDecimalInstance;
  readonly unit: UnitDefinition;
}
