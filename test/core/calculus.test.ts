import { describe, expect, it } from "vitest";
import {
  differentiate, differentiateSecond, integrateSimpson,
  integrateTrapezoidalFunction, integrateTrapezoidalSamples,
} from "../../src/core/calculus/index.js";

describe("calculus primitives", () => {
  it("approximates the first derivative with a five-point stencil", () => {
    const derivative = differentiate((x) => x.pow(3), 2, "0.001");
    expect(derivative.toNumber()).toBeCloseTo(12, 7);
  });

  it("approximates the second derivative with a five-point stencil", () => {
    const derivative = differentiateSecond((x) => x.pow(2), 3, "0.01");
    expect(derivative.toNumber()).toBeCloseTo(2, 8);
  });

  it("integrates functions using trapezoidal and Simpson composite rules", () => {
    const square = (x: import("../../src/index.js").QuantiFiDecimalInstance) => x.pow(2);
    expect(integrateTrapezoidalFunction((x) => x, 0, 2, 8).toString()).toBe("2");
    expect(integrateSimpson(square, 0, 1, 10).toNumber()).toBeCloseTo(1 / 3, 12);
    expect(integrateSimpson(square, 1, 0, 10).toNumber()).toBeCloseTo(-1 / 3, 12);
  });

  it("integrates strictly increasing tabulated samples", () => {
    expect(integrateTrapezoidalSamples([0, 1, 2], [0, 1, 2]).toString()).toBe("2");
    expect(() => integrateTrapezoidalSamples([0, 2, 1], [0, 1, 2])).toThrow();
  });

  it("rejects invalid finite-difference steps, interval counts, and non-finite results", () => {
    expect(() => differentiate((x) => x, 1, 0)).toThrow();
    expect(() => integrateSimpson((x) => x, 0, 1, 3)).toThrow();
    expect(() => differentiate(() => "NaN", 0, "0.01")).toThrow();
  });
});
