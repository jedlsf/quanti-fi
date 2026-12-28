import { describe, expect, it } from "vitest";
import { buildPayload, inspectPayload, migratePayload, parsePayload, upgradePayload } from "../../src/index.js";

describe("versioned utilities", () => {
  it("builds, parses, and inspects a versioned envelope", () => {
    const payload = buildPayload({ kind: "cash-flow", version: 1, data: { amount: "10.00" } });
    expect(parsePayload(payload).kind).toBe("cash-flow");
    expect(inspectPayload(payload).valid).toBe(true);
    expect(inspectPayload({ nope: true }).valid).toBe(false);
  });
  it("migrates explicitly and upgrades to the requested current version", () => {
    const v1 = buildPayload({ kind: "forecast", version: 1, data: { value: 2 } });
    const migration = { kind: "forecast", fromVersion: 1, toVersion: 2, migrate: (data: { value: number }) => ({ amount: data.value }) };
    expect(migratePayload(v1, migration).data).toEqual({ amount: 2 });
    expect(upgradePayload(v1, [migration], 2).version).toBe(2);
  });
});
