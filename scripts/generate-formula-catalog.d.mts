export interface FormulaCatalogGenerationResult {
  readonly formulaCount: number;
  readonly operationCount: number;
  readonly changed: boolean;
}

export interface ParsedFormulaRow {
  readonly heading: string;
  readonly formulaIds: readonly string[];
  readonly apiReferences: readonly string[];
  readonly description: string;
  readonly sourceIds: readonly string[];
  readonly explicitStatus: string;
  readonly domainLabel: string;
  readonly line: number;
}

/** Splits Markdown table cells while preserving escaped pipe characters. */
export declare function parseMarkdownTableCells(line: string): string[];

/** Expands abbreviated formula ID groups into fully-qualified stable identifiers. */
export declare function parseFormulaIds(value: string): string[];

/** Extracts method/member references from Markdown code spans. */
export declare function parsePublicApiReferences(value: string): string[];

/** Parses formula implementation rows from the human-maintained Markdown catalogue. */
export declare function parseFormulaRows(markdown: string): ParsedFormulaRow[];

/** Generates or verifies the deterministic formula-catalogue TypeScript snapshot. */
export declare function generateFormulaCatalog(options?: { readonly check?: boolean }): Promise<FormulaCatalogGenerationResult>;
