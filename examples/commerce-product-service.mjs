import {
  CostAccounting,
  Pricing,
} from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

const money = (amount) => MajikMoney.fromMajor(amount, "PHP");

const unitCost = CostAccounting.allocatedCostPerUnit({
  directCosts: [money("6000"), money("2000")],
  allocatedOverhead: money("2000"),
  units: "1000",
});

const costPlus = Pricing.costPlusPrice({
  unitCost,
  markupRate: "0.4",
});

const discountedPrice = Pricing.applyStackedDiscounts({
  listPrice: costPlus.unitPrice,
  discountRates: ["0.05", "0.10"],
});

const contributionModel = CostAccounting.costVolumeProfit({
  sellingPricePerUnit: discountedPrice.finalPrice,
  variableCostPerUnit: unitCost,
  fixedCosts: money("800"),
  units: "1000",
});

console.log("Commerce/product/service consumer example", {
  unitCost: unitCost.toMajorDecimal().toString(),
  listPrice: costPlus.unitPrice.toMajorDecimal().toString(),
  realizedPrice: discountedPrice.finalPrice.toMajorDecimal().toString(),
  discountTotal: discountedPrice.totalDiscount.toMajorDecimal().toString(),
  revenue: contributionModel.revenue.toMajorDecimal().toString(),
  contribution: contributionModel.contribution.toMajorDecimal().toString(),
  operatingIncome: contributionModel.operatingIncome.toMajorDecimal().toString(),
  breakEvenUnits: contributionModel.breakEvenUnits,
});
