import { describe, expect, it } from "vitest";
import {
  arccosine, arcsine, arctangent, arctangent2, cosine, degreesToRadians,
  lawOfCosinesAngle, lawOfCosinesSide, radiansToDegrees, sine, tangent,
  triangleAreaFromIncludedAngle,
} from "../../src/core/trigonometry/index.js";

describe("real trigonometry and triangle relations", () => {
  it("converts degrees and radians", () => {
    expect(radiansToDegrees(degreesToRadians(180)).toFixed(8)).toBe("180.00000000");
    expect(degreesToRadians(180).toNumber()).toBeCloseTo(Math.PI, 12);
  });

  it("computes trigonometric and inverse trigonometric functions", () => {
    expect(sine("1.570796326794896619231321691639751442098584699687").toFixed(8)).toBe("1.00000000");
    expect(cosine(0).toString()).toBe("1");
    expect(tangent(0).toString()).toBe("0");
    expect(arcsine(1).toNumber()).toBeCloseTo(Math.PI / 2, 12);
    expect(arccosine(1).toString()).toBe("0");
    expect(arctangent(1).toNumber()).toBeCloseTo(Math.PI / 4, 12);
    expect(arctangent2(1, -1).toNumber()).toBeCloseTo((3 * Math.PI) / 4, 12);
    expect(() => arcsine("1.01")).toThrow();
    expect(() => arccosine("-1.01")).toThrow();
    expect(() => arctangent2(0, 0)).toThrow();
  });

  it("calculates the law of cosines and included-angle triangle area", () => {
    const halfPi = "1.570796326794896619231321691639751442098584699687";
    expect(lawOfCosinesSide(3, 4, halfPi).toFixed(8)).toBe("5.00000000");
    expect(lawOfCosinesAngle(5, 3, 4).toNumber()).toBeCloseTo(Math.PI / 2, 12);
    expect(triangleAreaFromIncludedAngle(3, 4, halfPi).toFixed(8)).toBe("6.00000000");
    expect(() => lawOfCosinesAngle(10, 3, 4)).toThrow();
    expect(() => lawOfCosinesSide(0, 4, 1)).toThrow();
  });
});
