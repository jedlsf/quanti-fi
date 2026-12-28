import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { CostAccounting } from "../../../src/core/cost-accounting/cost-accounting.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("CostAccounting inventory, cost behavior, and CVP", () => {
  it("calculates COGS and preserves explicit cost classifications", () => {
    expect(CostAccounting.costOfGoodsSold({
      openingInventory: money("100"), purchases: money("300"), purchaseReturns: money("20"),
      freightIn: money("10"), closingInventory: money("50"),
    }).toMajorDecimal().toString()).toBe("340");
    const classification = CostAccounting.classifyCost({ amount: money("200"), traceability: "indirect", behavior: "fixed" });
    expect(classification.traceability).toBe("indirect");
    expect(classification.behavior).toBe("fixed");
  });

  it("calculates variable and mixed costs at explicit activity levels", () => {
    expect(CostAccounting.variableCostAtActivity({ variableCostPerUnit: money("5"), activityUnits: "10" }).toMajorDecimal().toString()).toBe("50");
    expect(CostAccounting.mixedCostAtActivity({ fixedComponent: money("100"), variableCostPerUnit: money("5"), activityUnits: "10" }).toMajorDecimal().toString()).toBe("150");
  });

  it("reconciles single-product cost-volume-profit metrics", () => {
    const result = CostAccounting.costVolumeProfit({
      sellingPricePerUnit: money("20"), variableCostPerUnit: money("12"), fixedCosts: money("400"), units: "100",
    });
    expect(result.revenue.toMajorDecimal().toString()).toBe("2000");
    expect(result.variableCosts.toMajorDecimal().toString()).toBe("1200");
    expect(result.contribution.toMajorDecimal().toString()).toBe("800");
    expect(result.operatingIncome.toMajorDecimal().toString()).toBe("400");
    expect(result.contributionMarginRatio).toBe("0.4");
    expect(result.breakEvenUnits).toBe("50");
  });
});

describe("CostAccounting allocation and unit costing", () => {
  it("allocates overhead proportionally and reconciles currency rounding", () => {
    const result = CostAccounting.allocateOverhead({
      totalOverhead: money("100"),
      costObjects: [{ id: "a", allocationBase: "1" }, { id: "b", allocationBase: "3" }],
    });
    expect(result.allocations[0].allocatedOverhead.toMajorDecimal().toString()).toBe("25");
    expect(result.allocations[1].allocatedOverhead.toMajorDecimal().toString()).toBe("75");
    expect(result.totalAllocatedOverhead.toMajorDecimal().toString()).toBe("100");

    const residue = CostAccounting.allocateOverhead({
      totalOverhead: money("100.01"),
      costObjects: [
        { id: "first", allocationBase: "1" },
        { id: "last-positive", allocationBase: "1" },
        { id: "zero-base", allocationBase: "0" },
      ],
    });
    expect(residue.allocations[0].allocatedOverhead.toMajorDecimal().toString()).toBe("50");
    expect(residue.allocations[1].allocatedOverhead.toMajorDecimal().toString()).toBe("50.01");
    expect(residue.allocations[2].allocatedOverhead.toMajorDecimal().toString()).toBe("0");
    expect(residue.totalAllocatedOverhead.toMajorDecimal().toString()).toBe("100.01");
  });

  it("calculates absorption costing for a production batch", () => {
    const result = CostAccounting.absorptionCosting({
      directMaterials: money("1000"), directLabor: money("500"),
      variableManufacturingOverhead: money("200"), fixedManufacturingOverhead: money("300"),
      unitsProduced: "100",
    });
    expect(result.totalManufacturingCost.toMajorDecimal().toString()).toBe("2000");
    expect(result.unitProductionCost.toMajorDecimal().toString()).toBe("20");
  });

  it("allocates activity pool costs by explicit cost-driver consumption", () => {
    const result = CostAccounting.activityBasedCosting({
      pools: [{ id: "machine", totalCost: money("1200"), totalDriverQuantity: "60" }],
      costObjects: [
        { id: "product-a", activities: [{ poolId: "machine", driverQuantity: "20" }] },
        { id: "product-b", activities: [{ poolId: "machine", driverQuantity: "40" }] },
      ],
    });
    expect(result.pools[0].costDriverRate.toMajorDecimal().toString()).toBe("20");
    expect(result.costObjects[0].totalAllocatedCost.toMajorDecimal().toString()).toBe("400");
    expect(result.costObjects[1].totalAllocatedCost.toMajorDecimal().toString()).toBe("800");
    expect(result.pools[0].unallocatedCost.toMajorDecimal().toString()).toBe("0");
    expectError(() => CostAccounting.activityBasedCosting({
      pools: [{ id: "machine", totalCost: money("1200"), totalDriverQuantity: "10" }],
      costObjects: [{ id: "a", activities: [{ poolId: "machine", driverQuantity: "20" }] }],
    }), "INVALID_ARGUMENT");
  });

  it("calculates standard cost, cost variances, batch cost, and allocated unit cost", () => {
    expect(CostAccounting.standardCost({ components: [
      { quantity: "2", standardRatePerUnit: money("10") },
      { quantity: "3", standardRatePerUnit: money("5") },
    ] }).toMajorDecimal().toString()).toBe("35");
    const variance = CostAccounting.costVariance({ actualCost: money("40"), standardCost: money("35") });
    expect(variance.variance.toMajorDecimal().toString()).toBe("5");
    expect(variance.direction).toBe("unfavorable");
    expect(CostAccounting.batchCost({ costComponents: [money("20"), money("30")] }).toMajorDecimal().toString()).toBe("50");
    expect(CostAccounting.unitCost({ totalCost: money("100"), units: "4" }).toMajorDecimal().toString()).toBe("25");
    expect(CostAccounting.allocatedCostPerUnit({
      directCosts: [money("100")], allocatedOverhead: money("100"), units: "10",
    }).toMajorDecimal().toString()).toBe("20");
  });
});

describe("CostAccounting inventory cost formulas", () => {
  it("issues FIFO inventory from oldest layers and preserves remaining layers", () => {
    const result = CostAccounting.fifoInventoryCosting({ costLayers: [{ quantity: "2", unitCost: money("5") }, { quantity: "3", unitCost: money("7") }], quantityIssued: "3" });
    expect(result.costOfGoodsIssued.toMajorDecimal().toString()).toBe("17");
    expect(result.closingQuantity).toBe("2");
    expect(result.closingInventoryValue.toMajorDecimal().toString()).toBe("14");
    expect(result.remainingLayers).toHaveLength(1);
    expect(result.remainingLayers[0].unitCost.toMajorDecimal().toString()).toBe("7");
    expectError(() => CostAccounting.fifoInventoryCosting({ costLayers: [{ quantity: "1", unitCost: money("5") }], quantityIssued: "2" }), "INVALID_ARGUMENT");
  });
  it("allocates periodic weighted-average cost between issued and closing quantities", () => {
    const result = CostAccounting.weightedAverageInventoryCosting({ openingQuantity: "2", openingInventoryValue: money("10"), purchasesQuantity: "3", purchaseCost: money("21"), quantityIssued: "3" });
    expect(result.averageCostPerUnit.toString()).toBe("6.2");
    expect(result.costOfGoodsIssued.toMajorDecimal().toString()).toBe("18.6");
    expect(result.closingQuantity).toBe("2");
    expect(result.closingInventoryValue.toMajorDecimal().toString()).toBe("12.4");
  });
});
