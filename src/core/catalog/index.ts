import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { FORMULA_DOMAINS } from "./domains.js";
import { GENERATED_FORMULA_CATALOG } from "./formula-catalog.generated.js";
import { FORMULA_CATALOG_SCHEMA_VERSION } from "./types.js";
import type {
  FormulaCatalogListOptions,
  FormulaCatalogStats,
  FormulaDescriptor,
  FormulaDomainSummary,
} from "./types.js";

export {
  FORMULA_CATALOG_SCHEMA_VERSION,
  type FormulaCatalogListOptions,
  type FormulaCatalogStats,
  type FormulaDescriptor,
  type FormulaDomainCategory,
  type FormulaDomainDescriptor,
  type FormulaDomainSummary,
  type FormulaImplementationStatus,
  type FormulaMemberKind,
  type FormulaOperationDescriptor,
  type FormulaParameterDescriptor,
  type FormulaPropertyDescriptor,
  type FormulaPublicApiReference,
  type FormulaTypeDescriptor,
  type FormulaValidationStatus,
  type FormulaWireFormat,
  type FormulaWireType,
} from "./types.js";
export { FORMULA_DOMAINS, getFormulaDomainDefinition } from "./domains.js";

/** Recursively freezes catalogue data without changing primitive values. */
function deepFreeze<T>(value: T): T {
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) return value;
  for (const child of Object.values(value as Record<string, unknown>) as unknown[] as unknown[]) deepFreeze(child);
  return Object.freeze(value);
}

const FORMULA_CATALOG: readonly FormulaDescriptor[] = deepFreeze(
  GENERATED_FORMULA_CATALOG as unknown as FormulaDescriptor[],
);

/**
 * Returns the immutable machine-readable formula catalogue snapshot.
 * The returned descriptors contain metadata only; they never contain executable functions.
 * @returns The complete immutable list of formula descriptors.
 */
export function getFormulaCatalog(): readonly FormulaDescriptor[] {
  return FORMULA_CATALOG;
}

/**
 * Looks up a formula by its exact stable identifier.
 * @param formulaId Stable formula identifier from the formula catalogue.
 * @returns The matching descriptor, or undefined when the ID is not present.
 * @throws QuantiFiError When formulaId is not a non-empty string.
 */
export function getFormulaDescriptor(formulaId: string): FormulaDescriptor | undefined {
  if (typeof formulaId !== "string" || formulaId.trim().length === 0) {
    throw new QuantiFiError("INVALID_ARGUMENT", "formulaId must be a non-empty string.");
  }
  return FORMULA_CATALOG.find((formula) => formula.id === formulaId.trim());
}

/**
 * Lists formula descriptors using optional exact-match filters.
 * @param options Optional domain, implementation, validation, and compatibility filters.
 * @returns An immutable array containing matching descriptors.
 */
export function listFormulaCatalog(
  options: FormulaCatalogListOptions = {},
): readonly FormulaDescriptor[] {
  if (
    options.domainId === undefined &&
    options.implementationStatus === undefined &&
    options.validationStatus === undefined &&
    options.mcpCompatibility === undefined
  ) return FORMULA_CATALOG;

  return Object.freeze(FORMULA_CATALOG.filter((formula) =>
    (options.domainId === undefined || formula.domainId === options.domainId) &&
    (options.implementationStatus === undefined || formula.implementationStatus === options.implementationStatus) &&
    (options.validationStatus === undefined || formula.validationStatus === options.validationStatus) &&
    (options.mcpCompatibility === undefined || formula.mcpCompatibility === options.mcpCompatibility)
  ));
}

/**
 * Searches formula IDs, names, descriptions, domain names, API member names, and source IDs.
 * @param query Non-empty case-insensitive search query; maximum 256 characters.
 * @param options Optional exact-match catalogue filters applied before text search.
 * @returns An immutable array of matching formula descriptors.
 * @throws QuantiFiError When query is empty or exceeds the supported length.
 */
export function searchFormulaCatalog(
  query: string,
  options: FormulaCatalogListOptions = {},
): readonly FormulaDescriptor[] {
  if (typeof query !== "string" || query.trim().length === 0 || query.length > 256) {
    throw new QuantiFiError("INVALID_ARGUMENT", "query must contain between 1 and 256 characters.");
  }
  const normalized = query.trim().toLocaleLowerCase("en");
  return Object.freeze(listFormulaCatalog(options).filter((formula) => {
    const values = [
      formula.id,
      formula.domainId,
      formula.domainName,
      formula.name,
      formula.description,
      ...formula.sourceIds,
      ...formula.operations.map((operation) =>
        operation.publicApi.exportName + " " + operation.publicApi.memberName
      ),
    ];
    return values.some((value) => value.toLocaleLowerCase("en").includes(normalized));
  }));
}

/**
 * Lists all canonical financial domains, mathematical foundations, and cross-cutting capabilities.
 * Formula counts are computed from the current generated catalogue snapshot.
 * @returns An immutable array of domains with formula counts.
 */
export function listFormulaDomains(): readonly FormulaDomainSummary[] {
  return Object.freeze(FORMULA_DOMAINS.map((domain) => {
    const formulas = FORMULA_CATALOG.filter((formula) => formula.domainId === domain.id);
    return Object.freeze({
      ...domain,
      formulaCount: formulas.length,
      implementedFormulaCount: formulas.filter((formula) => formula.implementationStatus === "implemented").length,
      validatedFormulaCount: formulas.filter((formula) => formula.validationStatus === "validated").length,
    });
  }));
}

/**
 * Returns aggregate counts for the current formula catalogue snapshot.
 * @returns Immutable catalogue statistics and schema version.
 */
export function getFormulaCatalogStats(): FormulaCatalogStats {
  const formulaCount = FORMULA_CATALOG.length;
  const operationCount = FORMULA_CATALOG.reduce((total, formula) => total + formula.operations.length, 0);
  const operations = FORMULA_CATALOG.flatMap((formula) => formula.operations);
  return Object.freeze({
    schemaVersion: FORMULA_CATALOG_SCHEMA_VERSION,
    formulaCount,
    implementedFormulaCount: FORMULA_CATALOG.filter((formula) => formula.implementationStatus === "implemented").length,
    validatedFormulaCount: FORMULA_CATALOG.filter((formula) => formula.validationStatus === "validated").length,
    plannedFormulaCount: FORMULA_CATALOG.filter((formula) => formula.implementationStatus === "planned").length,
    deferredFormulaCount: FORMULA_CATALOG.filter((formula) => formula.implementationStatus === "deferred").length,
    operationCount,
    directOperationCount: operations.filter((operation) => operation.mcpCompatibility === "direct").length,
    adapterRequiredOperationCount: operations.filter((operation) => operation.mcpCompatibility === "adapter-required").length,
  });
}
