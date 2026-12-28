import { describe, expect, it } from "vitest";
import {
  SI_UNITS, addQuantities, convertQuantity, createQuantity, createUnit,
  divideQuantities, multiplyQuantities, subtractQuantities,
} from "../../src/core/units/index.js";

describe("units and dimensional quantities", () => {
  it("converts compatible units without binary-number round trips", () => {
    const distance = createQuantity({ value: "1.25", unit: SI_UNITS.kilometer });
    const meters = convertQuantity(distance, SI_UNITS.meter);
    expect(meters.value.toString()).toBe("1250");
    expect(meters.unit.id).toBe("meter");
  });

  it("converts affine temperature units", () => {
    const freezing = createQuantity({ value: 0, unit: SI_UNITS.celsius });
    const fahrenheit = convertQuantity(freezing, SI_UNITS.fahrenheit);
    expect(fahrenheit.value.toNumber()).toBeCloseTo(32, 10);
  });

  it("adds quantities after converting the right operand into the left unit", () => {
    const left = createQuantity({ value: 500, unit: SI_UNITS.meter });
    const right = createQuantity({ value: "0.5", unit: SI_UNITS.kilometer });
    expect(addQuantities(left, right).value.toString()).toBe("1000");
  });

  it("treats affine temperature subtraction as a delta and rejects absolute addition", () => {
    const hot = createQuantity({ value: 30, unit: SI_UNITS.celsius });
    const cold = createQuantity({ value: 20, unit: SI_UNITS.celsius });
    expect(() => addQuantities(hot, cold)).toThrow();
    const difference = subtractQuantities(hot, cold);
    expect(difference.value.toString()).toBe("10");
    expect(difference.unit.isAffine).toBe(false);
  });

  it("rejects dimensionally incompatible addition", () => {
    const distance = createQuantity({ value: 2, unit: SI_UNITS.meter });
    const duration = createQuantity({ value: 2, unit: SI_UNITS.second });
    expect(() => addQuantities(distance, duration)).toThrow();
  });

  it("composes dimensions for multiplication and division", () => {
    const distance = createQuantity({ value: 100, unit: SI_UNITS.meter });
    const duration = createQuantity({ value: 10, unit: SI_UNITS.second });
    const speed = divideQuantities(distance, duration);
    expect(speed.value.toString()).toBe("10");
    expect(speed.unit.dimension.length).toBe(1);
    expect(speed.unit.dimension.time).toBe(-1);
    const area = multiplyQuantities(distance, distance);
    expect(area.value.toString()).toBe("10000");
    expect(area.unit.dimension.length).toBe(2);
  });

  it("rejects affine units in multiplicative compositions and freezes definitions", () => {
    const temperature = createQuantity({ value: 20, unit: SI_UNITS.celsius });
    expect(() => multiplyQuantities(temperature, temperature)).toThrow();
    expect(Object.isFrozen(SI_UNITS.meter)).toBe(true);
    expect(() => createUnit({
      id: "bad", symbol: "bad", dimension: { length: 1 }, scaleToBase: 0,
    })).toThrow();
  });
});
