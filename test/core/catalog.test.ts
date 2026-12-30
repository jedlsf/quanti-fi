import { describe, expect, it } from "vitest";
import { QuantiFi } from "../../src/quanti-fi.js";
import {
  FORMULA_CATALOG_SCHEMA_VERSION,
  getFormulaCatalog,
  getFormulaCatalogStats,
  getFormulaDescriptor,
  listFormulaCatalog,
  listFormulaDomains,
  searchFormulaCatalog,
} from "../../src/core/catalog/index.js";

describe("QuantiFi formula catalogue", () => {
  it("publishes the expected schema version and a broad, unique formula snapshot", () => {
    const catalog = getFormulaCatalog();
    const ids = catalog.map((formula) => formula.id);
    const stats = getFormulaCatalogStats();

    expect(FORMULA_CATALOG_SCHEMA_VERSION).toBe("1.0.0");
    expect(catalog.length).toBeGreaterThan(300);
    expect(new Set(ids).size).toBe(ids.length);
    expect(stats.formulaCount).toBe(catalog.length);
    expect(stats.operationCount).toBeGreaterThan(300);
  });

  it("looks up formulas by stable IDs, including expanded shorthand IDs", () => {
    expect(getFormulaDescriptor("BF.CAGR")?.domainId).toBe("basic-finance");
    expect(getFormulaDescriptor("TRIG.COS")?.domainId).toBe("trigonometry");
    expect(getFormulaDescriptor("GEOM.CIRCLE.CIRCUMFERENCE")?.domainId).toBe("geometry");
    expect(getFormulaDescriptor("ACC.DEFERRED_TAX.IAS12.TEMPORARY_DIFFERENCE")?.domainId).toBe("accounting");
    expect(getFormulaDescriptor("BF.NOT.A.REAL.FORMULA")).toBeUndefined();
  });

  it("keeps implementation state separate from independent validation state", () => {
    const cagr = getFormulaDescriptor("BF.CAGR");
    expect(cagr?.implementationStatus).toBe("implemented");
    expect(cagr?.validationStatus).toBe("pending");
    expect(cagr?.operations.length).toBeGreaterThan(0);
    expect(cagr?.operations[0]?.publicApi.memberName).toBe("cagr");
  });

  it("filters by domain, implementation, validation, and compatibility", () => {
    const finance = listFormulaCatalog({ domainId: "basic-finance" });
    expect(finance.length).toBeGreaterThan(10);
    expect(finance.every((formula) => formula.domainId === "basic-finance")).toBe(true);
    expect(listFormulaCatalog({ implementationStatus: "deferred" }).every((formula) => formula.implementationStatus === "deferred")).toBe(true);
    expect(listFormulaCatalog({ validationStatus: "validated" }).every((formula) => formula.validationStatus === "validated")).toBe(true);
    expect(listFormulaCatalog({ mcpCompatibility: "direct" }).every((formula) => formula.mcpCompatibility === "direct")).toBe(true);
  });

  it("searches formula names, descriptions, IDs, API references, and source IDs", () => {
    expect(searchFormulaCatalog("CAGR").some((formula) => formula.id === "BF.CAGR")).toBe(true);
    expect(searchFormulaCatalog("S01").length).toBeGreaterThan(0);
    expect(searchFormulaCatalog("cagr", { domainId: "basic-finance" }).every((formula) => formula.domainId === "basic-finance")).toBe(true);
  });

  it("rejects empty and oversized search queries", () => {
    expect(() => searchFormulaCatalog("   ")).toThrowError();
    expect(() => searchFormulaCatalog("x".repeat(257))).toThrowError();
    expect(() => getFormulaDescriptor("")).toThrowError();
  });

  it("returns immutable catalogue data and domain taxonomy", () => {
    const catalog = getFormulaCatalog();
    const domains = listFormulaDomains();
    expect(Object.isFrozen(catalog)).toBe(true);
    expect(Object.isFrozen(catalog[0])).toBe(true);
    expect(catalog[0]?.operations === undefined || Object.isFrozen(catalog[0].operations)).toBe(true);
    expect(Object.isFrozen(domains)).toBe(true);
    expect(domains.length).toBe(39);
    expect(domains.some((domain) => domain.id === "tax" && domain.category === "cross-cutting")).toBe(true);
    expect(QuantiFi.Catalog.getFormulaDescriptor).toBe(getFormulaDescriptor);
  });

  it("marks callbacks and opaque class instances as requiring specialized adapters", () => {
    const operations = getFormulaCatalog().flatMap((formula) => formula.operations);
    const specialized = operations.filter((operation) => operation.mcpCompatibility === "adapter-required");
    expect(specialized.length).toBeGreaterThan(0);
    expect(specialized.every((operation) => operation.limitations.length > 0)).toBe(true);
  });
});
