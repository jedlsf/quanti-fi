import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const expected = {
  "./cli": ["createProgram", "runProgram", "main", "getPackageVersion"],
  ".": [
    "QuantiFi", "combinations", "unitRate", "averageRateOfChange", "BasicFinance", "TimeValueOfMoney", "LoansAndCredit", "Accounting",
    "BusinessFinance", "Pricing", "CostAccounting", "StartupFinance", "SaaSEconomics",
    "CorporateFinance", "Valuation", "Investment", "EquityMarkets", "FixedIncome",
    "Derivatives", "PortfolioManagement", "QuantitativeAnalysis", "RiskManagement",
    "Tax", "TaxProfile", "TaxContext", "createUnit", "createQuantity", "convertQuantity",
    "addQuantities", "subtractQuantities", "multiplyQuantities", "divideQuantities",
    "differentiate", "differentiateSecond", "integrateSimpson", "integrateTrapezoidalFunction",
    "linearInterpolate", "logLinearInterpolate", "minimizeBounded", "maximizeBounded",
    "Curve", "geometricMean", "sampleExcessKurtosis", "normalQuantile", "matrixRank",
    "choleskyDecomposition",
    "absoluteValue", "power", "squareRoot", "nthRoot", "exponential",
    "naturalLogarithm", "commonLogarithm", "logarithm", "floorValue",
    "ceilingValue", "truncateValue", "roundToDecimalPlaces",
    "solveLinearEquation", "solveQuadraticEquation", "evaluatePolynomial",
    "addPolynomials", "subtractPolynomials", "multiplyPolynomials",
    "factorial", "permutations", "permutationsWithRepetition",
    "combinationsWithRepetition", "remainder", "euclideanModulo",
    "greatestCommonDivisor", "leastCommonMultiple", "isDivisibleBy",
    "modularExponentiation", "isCongruent", "arithmeticSequence", "geometricSequence",
    "circleArea", "circleCircumference", "rectangleArea", "rectanglePerimeter",
    "triangleArea", "trianglePerimeter", "triangleAreaFromSides", "cuboidVolume",
    "cuboidSurfaceArea", "sphereVolume", "sphereSurfaceArea", "cylinderVolume",
    "cylinderSurfaceArea", "distance2D", "midpoint2D", "slope2D",
    "degreesToRadians", "radiansToDegrees", "sine", "cosine", "tangent",
    "arcsine", "arccosine", "arctangent", "arctangent2",
    "lawOfCosinesSide", "lawOfCosinesAngle", "triangleAreaFromIncludedAngle",
    "getFormulaDomainDefinition",
    "getFormulaCatalog", "getFormulaDescriptor", "listFormulaCatalog", "searchFormulaCatalog",
    "listFormulaDomains", "getFormulaCatalogStats",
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
    "periodicToNominalAnnual", "unitRate", "averageRateOfChange",
  ],
  "./cash-flow": ["createCashFlow", "CashFlowSeries"],
  "./modeling": ["createFinancialPeriod", "createAssumption", "createForecast", "createScenario", "applyScenario"],
  "./arithmetic": ["absoluteValue", "power", "squareRoot", "nthRoot", "exponential", "naturalLogarithm", "commonLogarithm", "logarithm", "floorValue", "ceilingValue", "truncateValue", "roundToDecimalPlaces"],
  "./algebra": ["solveLinearEquation", "solveQuadraticEquation", "evaluatePolynomial", "addPolynomials", "subtractPolynomials", "multiplyPolynomials"],
  "./combinatorics": ["factorial", "permutations", "permutationsWithRepetition", "combinations", "combinationsWithRepetition"],
  "./number-theory": ["remainder", "euclideanModulo", "greatestCommonDivisor", "leastCommonMultiple", "isDivisibleBy", "modularExponentiation", "isCongruent", "arithmeticSequence", "geometricSequence"],
  "./geometry": ["circleArea", "circleCircumference", "rectangleArea", "rectanglePerimeter", "triangleArea", "trianglePerimeter", "triangleAreaFromSides", "cuboidVolume", "cuboidSurfaceArea", "sphereVolume", "sphereSurfaceArea", "cylinderVolume", "cylinderSurfaceArea", "distance2D", "midpoint2D", "slope2D"],
  "./trigonometry": ["degreesToRadians", "radiansToDegrees", "sine", "cosine", "tangent", "arcsine", "arccosine", "arctangent", "arctangent2", "lawOfCosinesSide", "lawOfCosinesAngle", "triangleAreaFromIncludedAngle"],
  "./catalog": ["getFormulaDomainDefinition", "getFormulaCatalog", "getFormulaDescriptor", "listFormulaCatalog", "searchFormulaCatalog", "listFormulaDomains", "getFormulaCatalogStats"],
};


const expectedValues = {
  ".": {
    FORMULA_CATALOG_SCHEMA_VERSION: "string",
    FORMULA_DOMAINS: "object",
  },
  "./catalog": {
    FORMULA_CATALOG_SCHEMA_VERSION: "string",
    FORMULA_DOMAINS: "object",
  },
};

assert.equal(manifest.type, "module");
assert.equal(manifest.sideEffects, false);
assert.deepEqual(manifest.bin, { "quanti-fi": "./dist/cli.js", quantifi: "./dist/cli.js" });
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
  for (const [symbol, expectedType] of Object.entries(expectedValues[subpath] ?? {})) {
    assert.equal(typeof mod[symbol], expectedType, "Missing " + symbol + " value export from " + subpath);
  }
  if (subpath === "./units") {
    assert.equal(typeof mod.SI_UNITS, "object", "Missing SI_UNITS from ./units");
    assert.ok(Object.isFrozen(mod.SI_UNITS), "SI_UNITS must be immutable");
  }
}
const packageRoot = await import(pathToFileURL(resolve(root, manifest.exports["."].import)).href);
for (const symbol of ["getFormulaCatalog", "getFormulaDescriptor", "listFormulaCatalog", "searchFormulaCatalog", "listFormulaDomains", "getFormulaCatalogStats"]) {
  assert.equal(typeof packageRoot.QuantiFi.Catalog[symbol], "function", "Missing QuantiFi.Catalog." + symbol);
}
for (const namespace of [
  "Numeric", "Statistics", "Probability", "LinearAlgebra", "Solvers", "Units",
  "Calculus", "Interpolation", "Optimization", "Curves", "Dates", "Rates", "CashFlow", "Modeling",
  "Arithmetic", "Algebra", "Combinatorics", "NumberTheory", "Geometry", "Trigonometry",
]) {
  assert.equal(typeof packageRoot.QuantiFi[namespace], "object", "Missing QuantiFi." + namespace);
}
console.log("Verified " + entries.length + " explicit package entrypoints and public foundation namespaces.");
