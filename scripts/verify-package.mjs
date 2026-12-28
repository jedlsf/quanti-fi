import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const expected = {
  ".": [
    "QuantiFi", "BasicFinance", "TimeValueOfMoney", "LoansAndCredit", "Accounting",
    "BusinessFinance", "Pricing", "CostAccounting", "StartupFinance", "SaaSEconomics",
    "CorporateFinance", "Valuation", "Investment", "EquityMarkets", "FixedIncome",
    "Derivatives", "PortfolioManagement", "QuantitativeAnalysis", "RiskManagement",
    "Tax", "TaxProfile", "TaxContext", "createUnit", "createQuantity", "convertQuantity",
    "addQuantities", "subtractQuantities", "multiplyQuantities", "divideQuantities",
    "differentiate", "differentiateSecond", "integrateSimpson", "integrateTrapezoidalFunction",
    "linearInterpolate", "logLinearInterpolate", "minimizeBounded", "maximizeBounded",
    "Curve", "geometricMean", "sampleExcessKurtosis", "normalQuantile", "matrixRank",
    "choleskyDecomposition",
  ],
  "./basic-finance": ["BasicFinance"],
  "./time-value": ["TimeValueOfMoney"],
  "./loans-credit": ["LoansAndCredit"],
  "./accounting": ["Accounting"],
  "./business-finance": ["BusinessFinance"],
  "./pricing": ["Pricing"],
  "./cost-accounting": ["CostAccounting"],
  "./startup-finance": ["StartupFinance"],
  "./saas-economics": ["SaaSEconomics"],
  "./corporate-finance": ["CorporateFinance"],
  "./valuation": ["Valuation"],
  "./investment": ["Investment"],
  "./equity-markets": ["EquityMarkets"],
  "./fixed-income": ["FixedIncome"],
  "./derivatives": ["Derivatives"],
  "./portfolio-management": ["PortfolioManagement"],
  "./quantitative-analysis": ["QuantitativeAnalysis"],
  "./risk-management": ["RiskManagement"],
  "./tax": ["Tax", "TaxProfile", "TaxContext"],
  "./utils": [],
  "./numeric": ["QuantiFiDecimal", "toDecimal", "moneyToDecimal", "decimalToMoney"],
  "./statistics": [
    "mean", "variance", "standardDeviation", "median", "quantile", "covariance", "correlation",
    "sum", "minimum", "maximum", "range", "geometricMean", "harmonicMean",
    "meanAbsoluteDeviation", "populationSkewness", "sampleSkewness",
    "populationExcessKurtosis", "sampleExcessKurtosis", "zScore",
  ],
  "./probability": [
    "combinations", "binomialProbability", "poissonProbability", "normalProbabilityDensity",
    "normalCumulativeProbability", "bernoulliProbability", "lognormalProbabilityDensity",
    "uniformProbabilityDensity", "uniformCumulativeProbability", "exponentialProbabilityDensity",
    "exponentialCumulativeProbability", "binomialCumulativeProbability",
    "poissonCumulativeProbability", "normalQuantile",
  ],
  "./linear-algebra": [
    "matrixFrom", "identityMatrix", "transposeMatrix", "multiplyMatrices", "determinant",
    "inverseMatrix", "solveLinearSystem", "addVectors", "subtractVectors", "scaleVector",
    "dotProduct", "vectorNorm", "addMatrices", "subtractMatrices", "scaleMatrix", "trace",
    "matrixRank", "choleskyDecomposition",
  ],
  "./solvers": ["solveBisection"],
  "./units": [
    "createUnit", "createQuantity", "convertQuantity", "addQuantities", "subtractQuantities",
    "multiplyQuantities", "divideQuantities", "multiplyUnits", "divideUnits", "powerUnit",
  ],
  "./calculus": [
    "differentiate", "differentiateSecond", "integrateSimpson",
    "integrateTrapezoidalFunction", "integrateTrapezoidalSamples",
  ],
  "./interpolation": ["linearInterpolate", "logLinearInterpolate"],
  "./optimization": ["minimizeBounded", "maximizeBounded"],
  "./curves": ["Curve"],
  "./dates": ["parseDateOnly", "compareDateOnly", "daysBetween", "addDays", "isLastDayOfMonth", "yearFraction"],
  "./rates": [
    "nominalToEffectiveAnnual", "effectiveToNominalAnnual", "effectiveAnnualToPeriodic",
    "periodicToEffectiveAnnual", "continuousToEffectiveAnnual", "effectiveAnnualToContinuous",
    "periodicToNominalAnnual",
  ],
  "./cash-flow": ["createCashFlow", "CashFlowSeries"],
  "./modeling": ["createFinancialPeriod", "createAssumption", "createForecast", "createScenario", "applyScenario"],
};

assert.equal(manifest.type, "module");
assert.equal(manifest.sideEffects, false);
const entries = Object.entries(manifest.exports);
assert.deepEqual(entries.map(([name]) => name).sort(), Object.keys(expected).sort());
assert.equal(entries.some(([name]) => name.includes("*")), false);

for (const [subpath, entry] of entries) {
  const js = resolve(root, entry.import);
  const dts = resolve(root, entry.types);
  assert.ok(existsSync(js), "Missing runtime target for " + subpath);
  assert.ok(existsSync(dts), "Missing declaration target for " + subpath);
  assert.equal(entry.default, entry.import);
  const mod = await import(pathToFileURL(js).href);
  for (const symbol of expected[subpath]) {
    assert.equal(typeof mod[symbol], "function", "Missing " + symbol + " from " + subpath);
  }
  if (subpath === "./units") {
    assert.equal(typeof mod.SI_UNITS, "object", "Missing SI_UNITS from ./units");
    assert.ok(Object.isFrozen(mod.SI_UNITS), "SI_UNITS must be immutable");
  }
}
const packageRoot = await import(pathToFileURL(resolve(root, manifest.exports["."].import)).href);
for (const namespace of [
  "Numeric", "Statistics", "Probability", "LinearAlgebra", "Solvers", "Units",
  "Calculus", "Interpolation", "Optimization", "Curves", "Dates", "Rates", "CashFlow", "Modeling",
]) {
  assert.equal(typeof packageRoot.QuantiFi[namespace], "object", "Missing QuantiFi." + namespace);
}
console.log("Verified " + entries.length + " explicit package entrypoints and public foundation namespaces.");
