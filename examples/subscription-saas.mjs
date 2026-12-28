import { SaaSEconomics } from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

const money = (amount) => MajikMoney.fromMajor(amount, "PHP");

const mrr = SaaSEconomics.monthlyRecurringRevenue({
  basis: "net-of-recurring-discounts",
  items: [
    ...Array.from({ length: 10 }, () => ({
      recurringAmount: money("1200"),
      billingIntervalMonths: "12",
    })),
    ...Array.from({ length: 10 }, () => ({
      recurringAmount: money("100"),
      billingIntervalMonths: "1",
    })),
  ],
});

const forecast = SaaSEconomics.subscriptionRevenueForecast({
  startingMrr: mrr.mrr,
  periods: [
    {
      period: 1,
      newMrr: money("250"),
      expansionMrr: money("100"),
      reactivationMrr: money("25"),
      contractionMrr: money("50"),
      churnedMrr: money("75"),
    },
    {
      period: 2,
      newMrr: money("300"),
      expansionMrr: money("125"),
      reactivationMrr: money("25"),
      contractionMrr: money("50"),
      churnedMrr: money("100"),
    },
  ],
});

const arr = SaaSEconomics.arrFromMrr({ mrr: forecast.endingMrr });
const customerAcquisitionCost = SaaSEconomics.customerAcquisitionCost({
  acquisitionCosts: [money("1500"), money("500")],
  newCustomersAcquired: "40",
});
const averageRevenuePerAccount = SaaSEconomics.averageRevenuePerAccount({
  mrr: mrr.mrr,
  activeAccounts: "20",
});
const lifetimeValue = SaaSEconomics.simpleLifetimeValue({
  monthlyAverageRevenuePerAccount: averageRevenuePerAccount,
  grossMargin: "0.8",
  monthlyCustomerChurnRate: "0.05",
});
const cacPaybackPeriods = SaaSEconomics.cacPaybackPeriods({
  customerAcquisitionCost,
  contributionPerCustomerPerPeriod: money("80"),
});

console.log("Subscription/SaaS consumer example", {
  startingMrr: mrr.mrr.toMajorDecimal().toString(),
  startingArrRunRate: SaaSEconomics.arrFromMrr({ mrr: mrr.mrr }).toMajorDecimal().toString(),
  forecastEndingMrr: forecast.endingMrr.toMajorDecimal().toString(),
  forecastEndingArrRunRate: arr.toMajorDecimal().toString(),
  customerAcquisitionCost: customerAcquisitionCost.toMajorDecimal().toString(),
  lifetimeValue: lifetimeValue.toMajorDecimal().toString(),
  cacPaybackPeriods: cacPaybackPeriods.toString(),
});
