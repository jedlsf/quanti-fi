import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const expected = {".":["QuantiFi","BasicFinance","TimeValueOfMoney","LoansAndCredit","Accounting","BusinessFinance","Pricing","CostAccounting","StartupFinance","SaaSEconomics","CorporateFinance","Valuation","Investment","EquityMarkets","FixedIncome","Derivatives","PortfolioManagement","QuantitativeAnalysis","RiskManagement","Tax","TaxProfile","TaxContext"],"./basic-finance":["BasicFinance"],"./time-value":["TimeValueOfMoney"],"./loans-credit":["LoansAndCredit"],"./accounting":["Accounting"],"./business-finance":["BusinessFinance"],"./pricing":["Pricing"],"./cost-accounting":["CostAccounting"],"./startup-finance":["StartupFinance"],"./saas-economics":["SaaSEconomics"],"./corporate-finance":["CorporateFinance"],"./valuation":["Valuation"],"./investment":["Investment"],"./equity-markets":["EquityMarkets"],"./fixed-income":["FixedIncome"],"./derivatives":["Derivatives"],"./portfolio-management":["PortfolioManagement"],"./quantitative-analysis":["QuantitativeAnalysis"],"./risk-management":["RiskManagement"],"./tax":["Tax","TaxProfile","TaxContext"],"./utils":[]};
assert.equal(manifest.type, "module"); assert.equal(manifest.sideEffects, false);
const entries = Object.entries(manifest.exports);
assert.deepEqual(entries.map(([name])=>name).sort(), Object.keys(expected).sort());
assert.equal(entries.some(([name])=>name.includes("*")), false);
for (const [subpath,entry] of entries) {
 const js=resolve(root,entry.import); const dts=resolve(root,entry.types);
 assert.ok(existsSync(js), "Missing runtime target for "+subpath); assert.ok(existsSync(dts), "Missing declaration target for "+subpath);
 assert.equal(entry.default,entry.import); const mod=await import(pathToFileURL(js).href);
 for (const symbol of expected[subpath]) assert.equal(typeof mod[symbol],"function","Missing "+symbol+" from "+subpath);
}
console.log("Verified "+entries.length+" explicit package entrypoints and "+expected["."].length+" root exports.");
