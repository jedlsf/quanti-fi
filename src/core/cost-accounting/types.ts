import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Inventory and purchasing components for cost of goods sold. */
export interface CostOfGoodsSoldInput {
  readonly openingInventory: MajikMoney;
  readonly purchases: MajikMoney;
  readonly purchaseReturns?: MajikMoney;
  readonly freightIn?: MajikMoney;
  readonly closingInventory: MajikMoney;
}

/** How a cost is traced to a product, service, or cost object. */
export type CostTraceability = "direct" | "indirect";

/** Cost behavior relative to the caller-selected activity driver. */
export type CostBehavior = "fixed" | "variable" | "mixed";

/** Inputs for explicit caller-directed cost classification. */
export interface CostClassificationInput {
  readonly amount: MajikMoney;
  readonly traceability: CostTraceability;
  readonly behavior: CostBehavior;
}

/** Result of preserving an explicit cost classification and amount. */
export interface CostClassificationResult extends CostClassificationInput {}

/** Inputs for variable cost at an explicit activity level. */
export interface VariableCostAtActivityInput {
  readonly variableCostPerUnit: MajikMoney;
  readonly activityUnits: DecimalInput;
}

/** Inputs for mixed cost at an explicit activity level. */
export interface MixedCostAtActivityInput {
  readonly fixedComponent: MajikMoney;
  readonly variableCostPerUnit: MajikMoney;
  readonly activityUnits: DecimalInput;
}

/** Inputs for a single-product cost-volume-profit calculation. */
export interface CostVolumeProfitInput {
  readonly sellingPricePerUnit: MajikMoney;
  readonly variableCostPerUnit: MajikMoney;
  readonly fixedCosts: MajikMoney;
  readonly units: DecimalInput;
}

/** Cost-volume-profit output for the supplied volume and break-even point. */
export interface CostVolumeProfitResult {
  readonly revenue: MajikMoney;
  readonly variableCosts: MajikMoney;
  readonly contribution: MajikMoney;
  readonly fixedCosts: MajikMoney;
  readonly operatingIncome: MajikMoney;
  readonly contributionMarginRatio: string;
  readonly breakEvenUnits: string;
}

/** One cost object and its caller-selected overhead allocation base. */
export interface OverheadCostObjectInput {
  readonly id: string;
  readonly allocationBase: DecimalInput;
}

/** Inputs for proportional overhead allocation. */
export interface OverheadAllocationInput {
  readonly totalOverhead: MajikMoney;
  readonly costObjects: readonly OverheadCostObjectInput[];
}

/** Allocated overhead for one cost object. */
export interface OverheadAllocation {
  readonly costObjectId: string;
  readonly allocationBase: string;
  readonly allocationShare: string;
  readonly allocatedOverhead: MajikMoney;
}

/** Reconciled overhead allocation result. */
export interface OverheadAllocationResult {
  readonly totalOverhead: MajikMoney;
  readonly totalAllocatedOverhead: MajikMoney;
  readonly allocations: readonly OverheadAllocation[];
}

/** Inputs for a simplified absorption-costing production batch. */
export interface AbsorptionCostingInput {
  readonly directMaterials: MajikMoney;
  readonly directLabor: MajikMoney;
  readonly variableManufacturingOverhead: MajikMoney;
  readonly fixedManufacturingOverhead: MajikMoney;
  readonly unitsProduced: DecimalInput;
}

/** Absorption-costing batch and per-unit results. */
export interface AbsorptionCostingResult {
  readonly totalManufacturingCost: MajikMoney;
  readonly unitsProduced: string;
  readonly unitProductionCost: MajikMoney;
}

/** One activity pool and its total driver capacity/volume. */
export interface ActivityCostPoolInput {
  readonly id: string;
  readonly totalCost: MajikMoney;
  readonly totalDriverQuantity: DecimalInput;
}

/** One cost object's usage of one activity driver. */
export interface ActivityConsumptionInput {
  readonly poolId: string;
  readonly driverQuantity: DecimalInput;
}

/** One cost object and its activity consumption. */
export interface ActivityCostObjectInput {
  readonly id: string;
  readonly activities: readonly ActivityConsumptionInput[];
}

/** Inputs for activity-based allocation across explicit cost pools and cost objects. */
export interface ActivityBasedCostingInput {
  readonly pools: readonly ActivityCostPoolInput[];
  readonly costObjects: readonly ActivityCostObjectInput[];
}

/** Activity cost assigned to one cost object from a single pool. */
export interface ActivityObjectPoolAllocation {
  readonly poolId: string;
  readonly driverQuantity: string;
  readonly allocatedCost: MajikMoney;
}

/** Total activity cost assigned to one object. */
export interface ActivityCostObjectAllocation {
  readonly costObjectId: string;
  readonly totalAllocatedCost: MajikMoney;
  readonly allocations: readonly ActivityObjectPoolAllocation[];
}

/** Cost-pool allocation and any unallocated residual. */
export interface ActivityPoolAllocation {
  readonly poolId: string;
  readonly costDriverRate: MajikMoney;
  readonly allocatedCost: MajikMoney;
  readonly unallocatedCost: MajikMoney;
}

/** Reconciled activity-based costing results. */
export interface ActivityBasedCostingResult {
  readonly costObjects: readonly ActivityCostObjectAllocation[];
  readonly pools: readonly ActivityPoolAllocation[];
}

/** One standard-cost component with quantity and standard rate per unit. */
export interface StandardCostComponentInput {
  readonly quantity: DecimalInput;
  readonly standardRatePerUnit: MajikMoney;
}

/** Inputs for calculating total standard cost from caller-defined standards. */
export interface StandardCostInput {
  readonly components: readonly StandardCostComponentInput[];
}

/** Inputs for actual-versus-standard cost variance. */
export interface CostVarianceInput {
  readonly actualCost: MajikMoney;
  readonly standardCost: MajikMoney;
}

/** Cost variance with an explicit cost-favorable direction. */
export interface CostVarianceResult {
  readonly actualCost: MajikMoney;
  readonly standardCost: MajikMoney;
  /** Actual less standard; positive is unfavorable for cost, negative is favorable. */
  readonly variance: MajikMoney;
  readonly direction: "favorable" | "unfavorable" | "none";
}

/** Inputs for total batch cost. */
export interface BatchCostInput {
  readonly costComponents: readonly MajikMoney[];
}

/** Inputs for average unit cost. */
export interface UnitCostInput {
  readonly totalCost: MajikMoney;
  readonly units: DecimalInput;
}

/** Inputs for direct plus allocated overhead cost per unit. */
export interface AllocatedCostPerUnitInput {
  readonly directCosts: readonly MajikMoney[];
  readonly allocatedOverhead: MajikMoney;
  readonly units: DecimalInput;
}


/** One inventory cost layer, ordered from oldest receipt to newest for FIFO calculations. */
export interface InventoryCostLayerInput { readonly quantity: DecimalInput; readonly unitCost: MajikMoney; }
/** FIFO inputs describing receipt layers and the quantity issued from inventory. */
export interface FifoInventoryCostingInput { readonly costLayers: readonly InventoryCostLayerInput[]; readonly quantityIssued: DecimalInput; }
/** FIFO result with issued cost, remaining inventory value, and residual cost layers. */
export interface FifoInventoryCostingResult {
  readonly quantityIssued: string;
  readonly closingQuantity: string;
  readonly costOfGoodsIssued: MajikMoney;
  readonly closingInventoryValue: MajikMoney;
  readonly remainingLayers: readonly { readonly quantity: string; readonly unitCost: MajikMoney }[];
}
/** Inputs for periodic weighted-average costing. */
export interface WeightedAverageInventoryCostingInput {
  readonly openingQuantity: DecimalInput;
  readonly openingInventoryValue: MajikMoney;
  readonly purchasesQuantity: DecimalInput;
  readonly purchaseCost: MajikMoney;
  readonly quantityIssued: DecimalInput;
}
/** Periodic weighted-average result with average unit cost and inventory balances. */
export interface WeightedAverageInventoryCostingResult {
  readonly averageCostPerUnit: QuantiFiDecimalInstance;
  readonly quantityIssued: string;
  readonly closingQuantity: string;
  readonly costOfGoodsIssued: MajikMoney;
  readonly closingInventoryValue: MajikMoney;
}
