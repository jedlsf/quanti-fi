import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import type {
  Quantity, QuantityInput, SIBaseDimension, UnitDefinition, UnitDefinitionInput, UnitDimension,
} from "./types.js";

const DIMENSIONS: readonly SIBaseDimension[] = [
  "length", "mass", "time", "electricCurrent", "thermodynamicTemperature",
  "amountOfSubstance", "luminousIntensity",
];

function normalizeDimension(dimension: UnitDimension): UnitDimension {
  const normalized: Partial<Record<SIBaseDimension, number>> = {};
  for (const [key, exponent] of Object.entries(dimension)) {
    if (!DIMENSIONS.includes(key as SIBaseDimension) ||
      !Number.isSafeInteger(exponent) || exponent === undefined) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Unit dimensions must use supported SI keys and safe integer exponents.", { dimension: key, exponent });
    }
    if (exponent !== 0) normalized[key as SIBaseDimension] = exponent;
  }
  return Object.freeze(normalized);
}

function sameDimension(left: UnitDimension, right: UnitDimension): boolean {
  return DIMENSIONS.every((key) => (left[key] ?? 0) === (right[key] ?? 0));
}

function assertCompatible(left: UnitDefinition, right: UnitDefinition): void {
  if (!sameDimension(left.dimension, right.dimension)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Quantities must have compatible dimensions.", {
      leftUnit: left.id, rightUnit: right.id,
    });
  }
}

function assertComposable(unit: UnitDefinition): void {
  if (unit.isAffine) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Affine units cannot be multiplied, divided, or exponentiated.", { unit: unit.id });
  }
}

function makeUnit(input: UnitDefinitionInput): UnitDefinition {
  if (!input.id.trim() || !input.symbol.trim()) throw new QuantiFiError("INVALID_ARGUMENT", "Unit id and symbol must be non-empty.");
  const scaleToBase = toDecimal(input.scaleToBase);
  const offsetToBase = toDecimal(input.offsetToBase ?? 0);
  if (!scaleToBase.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "scaleToBase must be positive.", { unit: input.id });
  const dimension = normalizeDimension(input.dimension);
  return Object.freeze({
    id: input.id,
    symbol: input.symbol,
    dimension,
    scaleToBase,
    offsetToBase,
    isAffine: !offsetToBase.isZero(),
  });
}

/** Defines a unit relative to an SI base representation. */
export function createUnit(input: UnitDefinitionInput): UnitDefinition {
  return makeUnit(input);
}

/** Creates an immutable quantity using an explicit, validated unit. */
export function createQuantity(input: QuantityInput): Quantity {
  if (!input.unit || !input.unit.dimension || !input.unit.scaleToBase) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Quantity requires a valid UnitDefinition.");
  }
  const unit = makeUnit({
    id: input.unit.id,
    symbol: input.unit.symbol,
    dimension: input.unit.dimension,
    scaleToBase: input.unit.scaleToBase,
    offsetToBase: input.unit.offsetToBase,
  });
  return Object.freeze({ value: toDecimal(input.value), unit });
}

/** Converts a quantity to another unit with an identical dimension vector. */
export function convertQuantity(quantity: Quantity, targetUnit: UnitDefinition): Quantity {
  assertCompatible(quantity.unit, targetUnit);
  const baseValue = quantity.value.mul(quantity.unit.scaleToBase).add(quantity.unit.offsetToBase);
  const converted = baseValue.minus(targetUnit.offsetToBase).div(targetUnit.scaleToBase);
  return createQuantity({ value: converted, unit: targetUnit });
}

/** Adds two compatible quantities and expresses the result in the left operand's unit. */
export function addQuantities(left: Quantity, right: Quantity): Quantity {
  if (left.unit.isAffine || right.unit.isAffine) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Absolute affine quantities cannot be added; use an explicit interval quantity.");
  }
  const convertedRight = convertQuantity(right, left.unit);
  return createQuantity({ value: left.value.add(convertedRight.value), unit: left.unit });
}

/** Subtracts two compatible quantities and expresses the result in the left operand's unit. */
export function subtractQuantities(left: Quantity, right: Quantity): Quantity {
  if (left.unit.isAffine || right.unit.isAffine) {
    if (!left.unit.isAffine || !right.unit.isAffine) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Affine points can only be subtracted from compatible affine points.");
    }
    assertCompatible(left.unit, right.unit);
    const convertedRight = convertQuantity(right, left.unit);
    const deltaUnit = makeUnit({
      id: "delta-" + left.unit.id,
      symbol: "Δ" + left.unit.symbol,
      dimension: left.unit.dimension,
      scaleToBase: left.unit.scaleToBase,
    });
    return createQuantity({ value: left.value.minus(convertedRight.value), unit: deltaUnit });
  }
  const convertedRight = convertQuantity(right, left.unit);
  return createQuantity({ value: left.value.minus(convertedRight.value), unit: left.unit });
}

/** Builds a derived unit by multiplying two non-affine unit dimensions. */
export function multiplyUnits(left: UnitDefinition, right: UnitDefinition): UnitDefinition {
  assertComposable(left);
  assertComposable(right);
  const dimension: Partial<Record<SIBaseDimension, number>> = {};
  for (const key of DIMENSIONS) {
    const power = (left.dimension[key] ?? 0) + (right.dimension[key] ?? 0);
    if (power !== 0) dimension[key] = power;
  }
  return makeUnit({
    id: left.id + "*" + right.id,
    symbol: left.symbol + "·" + right.symbol,
    dimension,
    scaleToBase: left.scaleToBase.mul(right.scaleToBase),
  });
}

/** Builds a derived unit by dividing two non-affine unit dimensions. */
export function divideUnits(left: UnitDefinition, right: UnitDefinition): UnitDefinition {
  assertComposable(left);
  assertComposable(right);
  const dimension: Partial<Record<SIBaseDimension, number>> = {};
  for (const key of DIMENSIONS) {
    const power = (left.dimension[key] ?? 0) - (right.dimension[key] ?? 0);
    if (power !== 0) dimension[key] = power;
  }
  return makeUnit({
    id: left.id + "/" + right.id,
    symbol: left.symbol + "/" + right.symbol,
    dimension,
    scaleToBase: left.scaleToBase.div(right.scaleToBase),
  });
}

/** Raises a non-affine unit to an integer power and scales its dimension vector. */
export function powerUnit(unit: UnitDefinition, exponent: number): UnitDefinition {
  assertComposable(unit);
  if (!Number.isSafeInteger(exponent)) throw new QuantiFiError("INVALID_ARGUMENT", "Unit exponent must be a safe integer.", { exponent });
  const dimension: Partial<Record<SIBaseDimension, number>> = {};
  for (const key of DIMENSIONS) {
    const power = (unit.dimension[key] ?? 0) * exponent;
    if (power !== 0) dimension[key] = power;
  }
  return makeUnit({
    id: unit.id + "^" + exponent,
    symbol: exponent === 0 ? "1" : unit.symbol + "^" + exponent,
    dimension,
    scaleToBase: unit.scaleToBase.pow(exponent),
  });
}

/** Multiplies two quantities and returns a quantity with a derived dimension. */
export function multiplyQuantities(left: Quantity, right: Quantity): Quantity {
  const unit = multiplyUnits(left.unit, right.unit);
  return createQuantity({ value: left.value.mul(right.value), unit });
}

/** Divides two quantities and returns a quantity with a derived dimension. */
export function divideQuantities(left: Quantity, right: Quantity): Quantity {
  if (right.value.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Cannot divide a quantity by zero.");
  const unit = divideUnits(left.unit, right.unit);
  return createQuantity({ value: left.value.div(right.value), unit });
}

/** Immutable starter catalogue of common SI and derived units. Currency intentionally remains MajikMoney. */
export const SI_UNITS = Object.freeze({
  meter: makeUnit({ id: "meter", symbol: "m", dimension: { length: 1 }, scaleToBase: 1 }),
  kilometer: makeUnit({ id: "kilometer", symbol: "km", dimension: { length: 1 }, scaleToBase: 1000 }),
  centimeter: makeUnit({ id: "centimeter", symbol: "cm", dimension: { length: 1 }, scaleToBase: "0.01" }),
  millimeter: makeUnit({ id: "millimeter", symbol: "mm", dimension: { length: 1 }, scaleToBase: "0.001" }),
  kilogram: makeUnit({ id: "kilogram", symbol: "kg", dimension: { mass: 1 }, scaleToBase: 1 }),
  gram: makeUnit({ id: "gram", symbol: "g", dimension: { mass: 1 }, scaleToBase: "0.001" }),
  second: makeUnit({ id: "second", symbol: "s", dimension: { time: 1 }, scaleToBase: 1 }),
  millisecond: makeUnit({ id: "millisecond", symbol: "ms", dimension: { time: 1 }, scaleToBase: "0.001" }),
  minute: makeUnit({ id: "minute", symbol: "min", dimension: { time: 1 }, scaleToBase: 60 }),
  hour: makeUnit({ id: "hour", symbol: "h", dimension: { time: 1 }, scaleToBase: 3600 }),
  ampere: makeUnit({ id: "ampere", symbol: "A", dimension: { electricCurrent: 1 }, scaleToBase: 1 }),
  mole: makeUnit({ id: "mole", symbol: "mol", dimension: { amountOfSubstance: 1 }, scaleToBase: 1 }),
  candela: makeUnit({ id: "candela", symbol: "cd", dimension: { luminousIntensity: 1 }, scaleToBase: 1 }),
  kelvin: makeUnit({ id: "kelvin", symbol: "K", dimension: { thermodynamicTemperature: 1 }, scaleToBase: 1 }),
  celsius: makeUnit({ id: "celsius", symbol: "°C", dimension: { thermodynamicTemperature: 1 }, scaleToBase: 1, offsetToBase: "273.15" }),
  fahrenheit: makeUnit({ id: "fahrenheit", symbol: "°F", dimension: { thermodynamicTemperature: 1 }, scaleToBase: new QuantiFiDecimal(5).div(9), offsetToBase: new QuantiFiDecimal("459.67").mul(5).div(9) }),
  newton: makeUnit({ id: "newton", symbol: "N", dimension: { mass: 1, length: 1, time: -2 }, scaleToBase: 1 }),
  joule: makeUnit({ id: "joule", symbol: "J", dimension: { mass: 1, length: 2, time: -2 }, scaleToBase: 1 }),
  watt: makeUnit({ id: "watt", symbol: "W", dimension: { mass: 1, length: 2, time: -3 }, scaleToBase: 1 }),
  pascal: makeUnit({ id: "pascal", symbol: "Pa", dimension: { mass: 1, length: -1, time: -2 }, scaleToBase: 1 }),
  hertz: makeUnit({ id: "hertz", symbol: "Hz", dimension: { time: -1 }, scaleToBase: 1 }),
});
