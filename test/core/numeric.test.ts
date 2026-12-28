import { describe, expect, it } from "vitest";
import { Decimal } from "decimal.js";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, decimalToMoney, moneyToDecimal, toDecimal, assertPositive } from "../../src/index.js";

describe("shared numeric kernel", () => {
  it("normalizes decimal strings without a number round-trip", () => {
    expect(toDecimal("0.123456789012345678901").toString()).toBe("0.123456789012345678901");
  });
  it("uses an isolated Decimal constructor", () => {
    const previous = Decimal.precision;
    toDecimal("1.23456789");
    expect(Decimal.precision).toBe(previous);
    expect(QuantiFiDecimal.precision).toBe(100);
  });
  it("rejects non-finite and non-positive values with typed errors", () => {
    expect(() => toDecimal("NaN")).toThrow();
    expect(() => assertPositive("0")).toThrow();
    expect(() => assertPositive("-0")).toThrow();
    expect(assertPositive("0.01").toString()).toBe("0.01");
  });
  it("bridges through MajikMoney major-unit decimals", () => {
    const money = MajikMoney.fromMajor("123.456", "PHP");
    expect(moneyToDecimal(money).toString()).toBe("123.46");
    expect(decimalToMoney("12.345", "PHP").toMajorString()).toBe("12.34");
  });
});
