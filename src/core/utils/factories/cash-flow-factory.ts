import { createCashFlow, type CashFlowInput } from "../../cash-flow/cash-flow.js";
import type { CashFlow } from "../../types/financial.js";

/** Public utility alias for constructing a validated cash flow. */
export function createCashFlowRecord(input: CashFlowInput): CashFlow {
  return createCashFlow(input);
}
