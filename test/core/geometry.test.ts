import { describe, expect, it } from "vitest";
import {
  circleArea, circleCircumference, cuboidSurfaceArea, cuboidVolume, cylinderSurfaceArea,
  cylinderVolume, distance2D, midpoint2D, rectangleArea, rectanglePerimeter,
  slope2D, sphereSurfaceArea, sphereVolume, triangleArea, triangleAreaFromSides,
  trianglePerimeter,
} from "../../src/core/geometry/index.js";

describe("Euclidean geometry formulas", () => {
  it("computes circular measurements", () => {
    expect(circleArea(2).toFixed(5)).toBe("12.56637");
    expect(circleCircumference(2).toFixed(5)).toBe("12.56637");
    expect(() => circleArea(-1)).toThrow();
  });

  it("computes planar shapes and validates triangle side lengths", () => {
    expect(rectangleArea(3, 4).toString()).toBe("12");
    expect(rectanglePerimeter(3, 4).toString()).toBe("14");
    expect(triangleArea(4, 3).toString()).toBe("6");
    expect(triangleAreaFromSides(3, 4, 5).toString()).toBe("6");
    expect(trianglePerimeter(3, 4, 5).toString()).toBe("12");
    expect(() => triangleAreaFromSides(1, 2, 3)).toThrow();
    expect(() => triangleAreaFromSides(0, 1, 1)).toThrow();
  });

  it("computes selected solid measurements", () => {
    expect(cuboidVolume(2, 3, 4).toString()).toBe("24");
    expect(cuboidSurfaceArea(2, 3, 4).toString()).toBe("52");
    expect(sphereSurfaceArea(1).toFixed(5)).toBe("12.56637");
    expect(sphereVolume(1).toFixed(5)).toBe("4.18879");
    expect(cylinderVolume(1, 2).toFixed(5)).toBe("6.28319");
    expect(cylinderSurfaceArea(1, 2).toFixed(5)).toBe("18.84956");
  });

  it("computes planar coordinate geometry", () => {
    expect(distance2D(0, 0, 3, 4).toString()).toBe("5");
    expect(midpoint2D(0, 2, 4, 6).x.toString()).toBe("2");
    expect(midpoint2D(0, 2, 4, 6).y.toString()).toBe("4");
    expect(slope2D(1, 2, 3, 6)?.toString()).toBe("2");
    expect(slope2D(2, 1, 2, 5)).toBeNull();
  });
});
