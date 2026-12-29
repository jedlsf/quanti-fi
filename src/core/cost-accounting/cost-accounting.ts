import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertPositive } from "../validation/numeric.js";
import { assertNonNegativeMoney, sumMoney } from "../financial/money-calculations.js";
import type {
  AbsorptionCostingInput, AbsorptionCostingResult, ActivityBasedCostingInput,
  ActivityBasedCostingResult, ActivityConsumptionInput, ActivityCostObjectAllocation,
  ActivityCostObjectInput, ActivityObjectPoolAllocation, ActivityPoolAllocation,
  AllocatedCostPerUnitInput, BatchCostInput, CostClassificationInput,
  CostClassificationResult, CostOfGoodsSoldInput, CostVarianceInput, CostVarianceResult,
  CostVolumeProfitInput, CostVolumeProfitResult, FifoInventoryCostingInput, FifoInventoryCostingResult, MixedCostAtActivityInput,
  WeightedAverageInventoryCostingInput, WeightedAverageInventoryCostingResult,
  OverheadAllocation, OverheadAllocationInput, OverheadAllocationResult,
  StandardCostInput, UnitCostInput, VariableCostAtActivityInput,
} from "./types.js";

/** Validates a non-negative Decimal activity quantity. */
function nonNegativeQuantity(value: import("../numeric/decimal-input.js").DecimalInput, field: string): QuantiFiDecimalInstance {
  const quantity = toDecimal(value);
  if (quantity.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be zero or greater.", { field });
  return quantity;
}

/**
 * Cost-of-goods, cost behavior, cost-volume-profit, allocation, and product/service
 * costing calculations. Classification and cost-driver choices are always supplied
 * by the caller; this domain does not infer traceability or accounting policy.
 */
export class CostAccounting {
  /**
   * Calculates COGS: opening inventory + purchases − returns + freight-in − closing inventory.
   * Formula ID: CA.COGS.PERIODIC. Sources: S06, S14.
   * @param input Inventory and purchasing components in one currency.
   * @returns Currency-rounded cost of goods sold.
   */
  public static costOfGoodsSold(input: CostOfGoodsSoldInput): MajikMoney {
    const values = [input.openingInventory, input.purchases, input.purchaseReturns ?? input.openingInventory, input.freightIn ?? input.openingInventory, input.closingInventory];
    const currency = assertSameCurrency(values);
    const opening = assertNonNegativeMoney(input.openingInventory, "openingInventory");
    const purchases = assertNonNegativeMoney(input.purchases, "purchases");
    const returns = input.purchaseReturns ? assertNonNegativeMoney(input.purchaseReturns, "purchaseReturns") : new QuantiFiDecimal(0);
    const freight = input.freightIn ? assertNonNegativeMoney(input.freightIn, "freightIn") : new QuantiFiDecimal(0);
    const closing = assertNonNegativeMoney(input.closingInventory, "closingInventory");
    const cogs = opening.add(purchases).minus(returns).add(freight).minus(closing);
    if (cogs.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Closing inventory and purchase returns cannot exceed goods available for sale.");
    return decimalToMoney(cogs, currency);
  }

  /**
   * Preserves caller-supplied direct/indirect and fixed/variable/mixed classifications.
   * Formula ID: CA.COST.CLASSIFICATION. Source: S06.
   * @param input Cost amount and its explicit classifications.
   * @returns Immutable cost classification; no classification is inferred.
   */
  public static classifyCost(input: CostClassificationInput): CostClassificationResult {
    assertNonNegativeMoney(input.amount, "amount");
    if (!["direct", "indirect"].includes(input.traceability)) throw new QuantiFiError("INVALID_ARGUMENT", "traceability must be 'direct' or 'indirect'.");
    if (!["fixed", "variable", "mixed"].includes(input.behavior)) throw new QuantiFiError("INVALID_ARGUMENT", "behavior must be 'fixed', 'variable', or 'mixed'.");
    return Object.freeze({ ...input });
  }

  /**
   * Calculates variable cost at an explicit activity level.
   * Formula ID: CA.COST.VARIABLE. Source: S06.
   * @param input Variable cost per driver unit and non-negative activity.
   * @returns Currency-rounded variable cost.
   */
  public static variableCostAtActivity(input: VariableCostAtActivityInput): MajikMoney {
    const rate = assertNonNegativeMoney(input.variableCostPerUnit, "variableCostPerUnit");
    const units = nonNegativeQuantity(input.activityUnits, "activityUnits");
    return decimalToMoney(rate.mul(units), input.variableCostPerUnit.currency.code);
  }

  /**
   * Calculates mixed cost as fixed component plus variable rate times activity.
   * Formula ID: CA.COST.MIXED. Source: S06.
   * @param input Fixed cost, variable rate, and non-negative activity volume.
   * @returns Currency-rounded mixed cost.
   */
  public static mixedCostAtActivity(input: MixedCostAtActivityInput): MajikMoney {
    const fixed = assertNonNegativeMoney(input.fixedComponent, "fixedComponent");
    const variable = assertNonNegativeMoney(input.variableCostPerUnit, "variableCostPerUnit");
    const units = nonNegativeQuantity(input.activityUnits, "activityUnits");
    const currency = assertSameCurrency([input.fixedComponent, input.variableCostPerUnit]);
    return decimalToMoney(fixed.add(variable.mul(units)), currency);
  }

  /**
   * Computes revenue, variable cost, contribution, operating income, margin, and break-even volume.
   * Formula ID: CA.CVP.SINGLE_PRODUCT. Source: S12.
   * @param input Unit price, variable cost, fixed costs, and supplied unit volume.
   * @returns Reconciled cost-volume-profit metrics for a single product and relevant range.
   */
  public static costVolumeProfit(input: CostVolumeProfitInput): CostVolumeProfitResult {
    const currency = assertSameCurrency([input.sellingPricePerUnit, input.variableCostPerUnit, input.fixedCosts]);
    const price = moneyToDecimal(input.sellingPricePerUnit);
    const variableRate = assertNonNegativeMoney(input.variableCostPerUnit, "variableCostPerUnit");
    const fixed = assertNonNegativeMoney(input.fixedCosts, "fixedCosts");
    if (!price.gt(0) || variableRate.gte(price)) throw new QuantiFiError("INVALID_ARGUMENT", "sellingPricePerUnit must be positive and exceed variableCostPerUnit.");
    const units = nonNegativeQuantity(input.units, "units");
    const contributionPerUnit = price.minus(variableRate);
    const revenue = price.mul(units);
    const variableCosts = variableRate.mul(units);
    const contribution = revenue.minus(variableCosts);
    const operatingIncome = contribution.minus(fixed);
    const breakEvenUnits = fixed.div(contributionPerUnit);
    return Object.freeze({
      revenue: decimalToMoney(revenue, currency),
      variableCosts: decimalToMoney(variableCosts, currency),
      contribution: decimalToMoney(contribution, currency),
      fixedCosts: input.fixedCosts,
      operatingIncome: decimalToMoney(operatingIncome, currency),
      contributionMarginRatio: contributionPerUnit.div(price).toString(),
      breakEvenUnits: breakEvenUnits.toString(),
    });
  }

  /**
   * Allocates overhead by a caller-selected base in proportion to each cost object's share.
   * Formula ID: CA.OVERHEAD.ALLOCATION. Source: S06.
   * @param input Total overhead and cost objects with non-negative bases.
   * @returns Frozen allocation details; rounded allocations reconcile to the overhead total.
   */
  public static allocateOverhead(input: OverheadAllocationInput): OverheadAllocationResult {
    if (!Array.isArray(input.costObjects) || input.costObjects.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one cost object is required.");
    const overhead = assertNonNegativeMoney(input.totalOverhead, "totalOverhead");
    const ids = new Set<string>();
    const bases = input.costObjects.map((item, index) => {
      if (typeof item.id !== "string" || item.id.trim().length === 0 || ids.has(item.id)) throw new QuantiFiError("INVALID_ARGUMENT", "Cost object ids must be non-empty and unique.", { index });
      ids.add(item.id);
      return { id: item.id, base: nonNegativeQuantity(item.allocationBase, "costObjects[" + index + "].allocationBase") };
    });
    const totalBase = bases.reduce((total, item) => total.add(item.base), new QuantiFiDecimal(0));
    if (!totalBase.gt(0)) throw new QuantiFiError("DIVISION_BY_ZERO", "The sum of allocation bases must be greater than zero.");
    let allocatedSoFar = new QuantiFiDecimal(0);
    const lastPositiveBaseIndex = bases.reduce((last, item, index) => item.base.gt(0) ? index : last, -1);
    const allocations: OverheadAllocation[] = bases.map((item, index) => {
      const raw = overhead.mul(item.base).div(totalBase);
      const amount = index === lastPositiveBaseIndex ? overhead.minus(allocatedSoFar) : raw;
      const rounded = decimalToMoney(amount, input.totalOverhead.currency.code);
      allocatedSoFar = allocatedSoFar.add(moneyToDecimal(rounded));
      return Object.freeze({
        costObjectId: item.id,
        allocationBase: item.base.toString(),
        allocationShare: item.base.div(totalBase).toString(),
        allocatedOverhead: rounded,
      });
    });
    const totalAllocatedOverhead = decimalToMoney(allocatedSoFar, input.totalOverhead.currency.code);
    return Object.freeze({ totalOverhead: input.totalOverhead, totalAllocatedOverhead, allocations: Object.freeze(allocations) });
  }

  /**
   * Calculates total manufacturing cost and absorbed cost per unit for one production batch.
   * Formula ID: CA.COST.ABSORPTION.UNIT. Sources: S06, S14.
   * @param input Direct materials/labor and variable/fixed manufacturing overhead totals.
   * @returns Batch manufacturing cost and average production cost per unit.
   */
  public static absorptionCosting(input: AbsorptionCostingInput): AbsorptionCostingResult {
    const components = [input.directMaterials, input.directLabor, input.variableManufacturingOverhead, input.fixedManufacturingOverhead];
    const { currency, amount } = sumMoney(components, "absorption-costing components");
    for (const [index, component] of components.entries()) assertNonNegativeMoney(component, "components[" + index + "]");
    const units = assertPositive(input.unitsProduced, "unitsProduced");
    return Object.freeze({
      totalManufacturingCost: decimalToMoney(amount, currency),
      unitsProduced: units.toString(),
      unitProductionCost: decimalToMoney(amount.div(units), currency),
    });
  }

  /**
   * Allocates activity-pool costs to cost objects by explicit driver consumption.
   * Formula ID: CA.COST.ACTIVITY_BASED. Source: S14.
   * @param input Activity pools, total driver volumes, cost objects, and their consumption.
   * @returns Cost per object and pool reconciliation including unallocated residuals.
   */
  public static activityBasedCosting(input: ActivityBasedCostingInput): ActivityBasedCostingResult {
    if (!Array.isArray(input.pools) || input.pools.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one activity pool is required.");
    if (!Array.isArray(input.costObjects) || input.costObjects.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one cost object is required.");
    const currency = assertSameCurrency(input.pools.map(pool => pool.totalCost));
    const poolIds = new Set<string>();
    const objectIds = new Set<string>();
    const pools = input.pools.map((pool, index) => {
      if (typeof pool.id !== "string" || pool.id.trim().length === 0 || poolIds.has(pool.id)) throw new QuantiFiError("INVALID_ARGUMENT", "Activity pool ids must be non-empty and unique.", { index });
      poolIds.add(pool.id);
      const cost = assertNonNegativeMoney(pool.totalCost, "pools[" + index + "].totalCost");
      const drivers = assertPositive(pool.totalDriverQuantity, "pools[" + index + "].totalDriverQuantity");
      return { id: pool.id, cost, drivers };
    });
    type NormalizedActivity = { readonly poolId: string; readonly quantity: QuantiFiDecimalInstance };
    type NormalizedCostObject = { readonly id: string; readonly activities: readonly NormalizedActivity[] };
    const objects: NormalizedCostObject[] = input.costObjects.map((object: ActivityCostObjectInput, index: number): NormalizedCostObject => {
      if (typeof object.id !== "string" || object.id.trim().length === 0 || objectIds.has(object.id)) throw new QuantiFiError("INVALID_ARGUMENT", "Cost object ids must be non-empty and unique.", { index });
      objectIds.add(object.id);
      const activities: NormalizedActivity[] = object.activities.map((activity: ActivityConsumptionInput, activityIndex: number): NormalizedActivity => {
        if (!poolIds.has(activity.poolId)) throw new QuantiFiError("INVALID_ARGUMENT", "Activity references an unknown pool.", { poolId: activity.poolId });
        return { poolId: activity.poolId, quantity: nonNegativeQuantity(activity.driverQuantity, "costObjects[" + index + "].activities[" + activityIndex + "].driverQuantity") };
      });
      return { id: object.id, activities };
    });
    const costObjectAllocations: { id: string; allocations: ActivityObjectPoolAllocation[]; total: QuantiFiDecimalInstance }[] = objects.map((object: NormalizedCostObject) => ({ id: object.id, allocations: [], total: new QuantiFiDecimal(0) }));
    const poolResults: ActivityPoolAllocation[] = [];
    for (const pool of pools) {
      const consumed = objects.map(object => ({
        objectId: object.id,
        quantity: object.activities.filter((activity: NormalizedActivity) => activity.poolId === pool.id).reduce((total: QuantiFiDecimalInstance, activity: NormalizedActivity) => total.add(activity.quantity), new QuantiFiDecimal(0)),
      })).filter(item => item.quantity.gt(0));
      const totalConsumed = consumed.reduce((total, item) => total.add(item.quantity), new QuantiFiDecimal(0));
      if (totalConsumed.gt(pool.drivers)) throw new QuantiFiError("INVALID_ARGUMENT", "Total consumed driver quantity exceeds the pool's stated totalDriverQuantity.", { poolId: pool.id });
      let allocated = new QuantiFiDecimal(0);
      for (const [index, item] of consumed.entries()) {
        const raw = pool.cost.mul(item.quantity).div(pool.drivers);
        const amount = index === consumed.length - 1
          ? decimalToMoney(pool.cost.mul(totalConsumed).div(pool.drivers).minus(allocated), currency)
          : decimalToMoney(raw, currency);
        const amountDecimal = moneyToDecimal(amount);
        allocated = allocated.add(amountDecimal);
        const objectResult = costObjectAllocations.find(entry => entry.id === item.objectId);
        if (!objectResult) throw new QuantiFiError("INVALID_ARGUMENT", "Activity cost object could not be resolved.");
        objectResult.total = objectResult.total.add(amountDecimal);
        objectResult.allocations.push(Object.freeze({ poolId: pool.id, driverQuantity: item.quantity.toString(), allocatedCost: amount }));
      }
      const unallocated = pool.cost.minus(allocated);
      poolResults.push(Object.freeze({
        poolId: pool.id,
        costDriverRate: decimalToMoney(pool.cost.div(pool.drivers), currency),
        allocatedCost: decimalToMoney(allocated, currency),
        unallocatedCost: decimalToMoney(unallocated, currency),
      }));
    }
    const resultObjects: ActivityCostObjectAllocation[] = costObjectAllocations.map(object => Object.freeze({
      costObjectId: object.id,
      totalAllocatedCost: decimalToMoney(object.total, currency),
      allocations: Object.freeze(object.allocations),
    }));
    return Object.freeze({ costObjects: Object.freeze(resultObjects), pools: Object.freeze(poolResults) });
  }

  /**
   * Calculates standard cost from caller-supplied standard quantities and unit rates.
   * Formula ID: CA.COST.STANDARD. Source: S06.
   * @param input Standard cost components with non-negative quantities and rates.
   * @returns Currency-rounded total standard cost.
   */
  public static standardCost(input: StandardCostInput): MajikMoney {
    if (!Array.isArray(input.components) || input.components.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one standard-cost component is required.");
    const currency = assertSameCurrency(input.components.map(component => component.standardRatePerUnit));
    const total = input.components.reduce((amount, component, index) => {
      const quantity = nonNegativeQuantity(component.quantity, "components[" + index + "].quantity");
      const rate = assertNonNegativeMoney(component.standardRatePerUnit, "components[" + index + "].standardRatePerUnit");
      return amount.add(quantity.mul(rate));
    }, new QuantiFiDecimal(0));
    return decimalToMoney(total, currency);
  }

  /**
   * Calculates actual less standard cost; positive variance is unfavorable for cost.
   * Formula ID: CA.COST.VARIANCE. Source: S06.
   * @param input Actual and standard cost in one currency.
   * @returns Signed variance with explicit favorable/unfavorable direction.
   */
  public static costVariance(input: CostVarianceInput): CostVarianceResult {
    const currency = assertSameCurrency([input.actualCost, input.standardCost]);
    const actual = assertNonNegativeMoney(input.actualCost, "actualCost");
    const standard = assertNonNegativeMoney(input.standardCost, "standardCost");
    const difference = actual.minus(standard);
    return Object.freeze({
      actualCost: input.actualCost,
      standardCost: input.standardCost,
      variance: decimalToMoney(difference, currency),
      direction: difference.gt(0) ? "unfavorable" : difference.lt(0) ? "favorable" : "none",
    });
  }

  /**
   * Sums a batch's non-empty direct and indirect cost components.
   * Formula ID: CA.COST.BATCH. Source: S06.
   * @param input Cost components assigned to the batch.
   * @returns Currency-rounded batch cost.
   */
  public static batchCost(input: BatchCostInput): MajikMoney {
    const total = sumMoney(input.costComponents, "costComponents");
    for (const [index, component] of input.costComponents.entries()) assertNonNegativeMoney(component, "costComponents[" + index + "]");
    return decimalToMoney(total.amount, total.currency);
  }

  /**
   * Calculates average cost per unit from a total cost and positive output volume.
   * Formula ID: CA.COST.UNIT. Source: S06.
   * @param input Total cost and positive number of units.
   * @returns Currency-rounded unit cost.
   */
  public static unitCost(input: UnitCostInput): MajikMoney {
    const total = assertNonNegativeMoney(input.totalCost, "totalCost");
    const units = assertPositive(input.units, "units");
    return decimalToMoney(total.div(units), input.totalCost.currency.code);
  }

  /**
   * Calculates direct plus allocated overhead cost per product/service unit.
   * Formula ID: CA.COST.ALLOCATED.PER_UNIT. Sources: S06, S14.
   * @param input Non-empty direct costs, allocated overhead, and positive units.
   * @returns Currency-rounded allocated unit cost.
   */
  public static allocatedCostPerUnit(input: AllocatedCostPerUnitInput): MajikMoney {
    const components = [...input.directCosts, input.allocatedOverhead];
    const total = sumMoney(components, "directCosts and allocatedOverhead");
    for (const [index, component] of components.entries()) assertNonNegativeMoney(component, "costs[" + index + "]");
    const units = assertPositive(input.units, "units");
    return decimalToMoney(total.amount.div(units), total.currency);
  }

  /** Calculates FIFO issue cost using cost layers ordered oldest first. Formula ID: CA.INVENTORY.FIFO.ISSUE. Source: S52. */
  public static fifoInventoryCosting(input: FifoInventoryCostingInput): FifoInventoryCostingResult {
    if (!Array.isArray(input.costLayers) || input.costLayers.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one FIFO cost layer is required.");
    const currency = assertSameCurrency(input.costLayers.map((layer) => layer.unitCost));
    const requested = nonNegativeQuantity(input.quantityIssued, "quantityIssued");
    let remainingToIssue = requested, costOfGoodsIssued = new QuantiFiDecimal(0), closingInventoryValue = new QuantiFiDecimal(0), closingQuantity = new QuantiFiDecimal(0), availableQuantity = new QuantiFiDecimal(0);
    const remainingLayers: { quantity: string; unitCost: MajikMoney }[] = [];
    for (const [index, layer] of input.costLayers.entries()) {
      const quantity = nonNegativeQuantity(layer.quantity, "costLayers[" + index + "].quantity");
      const unitCost = assertNonNegativeMoney(layer.unitCost, "costLayers[" + index + "].unitCost");
      availableQuantity = availableQuantity.add(quantity);
      const issued = quantity.lte(remainingToIssue) ? quantity : remainingToIssue;
      const remaining = quantity.minus(issued);
      costOfGoodsIssued = costOfGoodsIssued.add(issued.mul(unitCost));
      if (remaining.gt(0)) {
        closingQuantity = closingQuantity.add(remaining);
        closingInventoryValue = closingInventoryValue.add(remaining.mul(unitCost));
        remainingLayers.push(Object.freeze({ quantity: remaining.toString(), unitCost: layer.unitCost }));
      }
      remainingToIssue = remainingToIssue.minus(issued);
    }
    if (requested.gt(availableQuantity)) throw new QuantiFiError("INVALID_ARGUMENT", "quantityIssued cannot exceed the quantity available in FIFO cost layers.");
    return Object.freeze({ quantityIssued: requested.toString(), closingQuantity: closingQuantity.toString(), costOfGoodsIssued: decimalToMoney(costOfGoodsIssued, currency), closingInventoryValue: decimalToMoney(closingInventoryValue, currency), remainingLayers: Object.freeze(remainingLayers) });
  }

  /** Calculates periodic weighted-average unit cost and allocates it between issues and closing inventory. Formula ID: CA.INVENTORY.WEIGHTED_AVERAGE.ISSUE. Source: S52. */
  public static weightedAverageInventoryCosting(input: WeightedAverageInventoryCostingInput): WeightedAverageInventoryCostingResult {
    assertSameCurrency([input.openingInventoryValue, input.purchaseCost]);
    const openingQuantity = nonNegativeQuantity(input.openingQuantity, "openingQuantity");
    const purchasesQuantity = nonNegativeQuantity(input.purchasesQuantity, "purchasesQuantity");
    const quantityIssued = nonNegativeQuantity(input.quantityIssued, "quantityIssued");
    const openingValue = assertNonNegativeMoney(input.openingInventoryValue, "openingInventoryValue");
    const purchaseValue = assertNonNegativeMoney(input.purchaseCost, "purchaseCost");
    const availableQuantity = openingQuantity.add(purchasesQuantity);
    if (availableQuantity.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Total quantity available for weighted-average costing must be greater than zero.");
    if (quantityIssued.gt(availableQuantity)) throw new QuantiFiError("INVALID_ARGUMENT", "quantityIssued cannot exceed the quantity available.");
    const averageCost = openingValue.add(purchaseValue).div(availableQuantity);
    const closingQuantity = availableQuantity.minus(quantityIssued), currency = input.openingInventoryValue.currency.code;
    return Object.freeze({ averageCostPerUnit: averageCost, quantityIssued: quantityIssued.toString(), closingQuantity: closingQuantity.toString(), costOfGoodsIssued: decimalToMoney(averageCost.mul(quantityIssued), currency), closingInventoryValue: decimalToMoney(averageCost.mul(closingQuantity), currency) });
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}

}
