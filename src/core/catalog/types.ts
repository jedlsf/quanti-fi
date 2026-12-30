/** Version of the generated QuantiFi formula catalogue contract. */
export const FORMULA_CATALOG_SCHEMA_VERSION = "1.0.0" as const;

/** Broad ownership category for a QuantiFi formula domain. */
export type FormulaDomainCategory =
  | "financial"
  | "mathematical"
  | "shared-foundation"
  | "cross-cutting";

/** Implementation state recorded by the human-maintained formula catalogue. */
export type FormulaImplementationStatus =
  | "planned"
  | "in-progress"
  | "implemented"
  | "deferred";

/** Independent validation state; implementation does not imply validation. */
export type FormulaValidationStatus = "pending" | "validated" | "not-applicable";

/** TypeScript declaration category used by a formula operation. */
export type FormulaMemberKind =
  | "function"
  | "static-method"
  | "instance-method"
  | "constant"
  | "unknown";

/** Runtime JSON wire type used to describe one TypeScript type. */
export type FormulaWireType =
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "object"
  | "array"
  | "union"
  | "unknown";

/** Known loss-preserving wire representations for non-JSON-native values. */
export type FormulaWireFormat =
  | "decimal-string"
  | "money"
  | "bigint-string"
  | "iso-date"
  | "iso-datetime"
  | "string-enum"
  | "number-enum";

/** A recursively serializable description of a public TypeScript type. */
export interface FormulaTypeDescriptor {
  /** Broad JSON representation. */
  readonly wireType: FormulaWireType;
  /** Semantic wire representation, when a special value adapter is required. */
  readonly format?: FormulaWireFormat;
  /** Human-readable TypeScript type name or explanatory label. */
  readonly typeName: string;
  /** JSDoc description, when present. */
  readonly description?: string;
  /** Literal alternatives for string/number/boolean literal unions. */
  readonly enumValues?: readonly (string | number | boolean)[];
  /** Alternatives for a TypeScript union. */
  readonly alternatives?: readonly FormulaTypeDescriptor[];
  /** Element schema for arrays and tuples. */
  readonly items?: FormulaTypeDescriptor;
  /** Named properties for bounded object/interface contracts. */
  readonly properties?: readonly FormulaPropertyDescriptor[];
  /** Whether a consumer can represent this value using the documented JSON wire format. */
  readonly mcpSerializable: boolean;
  /** Why a consumer needs an adapter or cannot safely represent this type. */
  readonly limitation?: string;
}

/** A named property within an object/interface type descriptor. */
export interface FormulaPropertyDescriptor {
  /** Property identifier. */
  readonly name: string;
  /** Whether the property may be omitted. */
  readonly optional: boolean;
  /** Recursive property type. */
  readonly type: FormulaTypeDescriptor;
}

/** A parameter from a documented public TypeScript function or method. */
export interface FormulaParameterDescriptor {
  /** Parameter identifier or generated binding-pattern label. */
  readonly name: string;
  /** Whether the caller may omit this parameter. */
  readonly optional: boolean;
  /** Whether the parameter is variadic. */
  readonly rest: boolean;
  /** TypeScript parameter description, when present. */
  readonly description?: string;
  /** Recursive parameter type. */
  readonly type: FormulaTypeDescriptor;
}

/** Public package reference for a formula operation. */
export interface FormulaPublicApiReference {
  /** Import path from the published package, never an internal source path. */
  readonly importPath: string;
  /** Exported class/function/constant name. */
  readonly exportName: string;
  /** Method or member name; equals exportName for a free function. */
  readonly memberName: string;
  /** Declaration kind. */
  readonly memberKind: FormulaMemberKind;
  /** Repository source location used to generate and audit this reference. */
  readonly sourcePath?: string;
}

/** Metadata for one public function, class method, or related exported constant. */
export interface FormulaOperationDescriptor {
  /** Stable formula ID associated with this operation. */
  readonly formulaId: string;
  /** Stable operation identifier within the catalogue. */
  readonly operationId: string;
  /** Human-readable operation name. */
  readonly name: string;
  /** Public package member reference. */
  readonly publicApi: FormulaPublicApiReference;
  /** Declared parameters and recursively derived type descriptions. */
  readonly parameters: readonly FormulaParameterDescriptor[];
  /** Declared return type and wire representation. */
  readonly returns: FormulaTypeDescriptor;
  /** Whether the operation can be represented directly as JSON metadata. */
  readonly mcpCompatibility: "direct" | "adapter-required" | "metadata-only" | "unsupported";
  /** Whether the formula ID maps to this operation exactly, to an operation family, or cannot be resolved. */
  readonly mapping: "exact" | "family" | "unresolved";
  /** Reasons that prevent or constrain direct wire representation. */
  readonly limitations: readonly string[];
}

/** Immutable formula descriptor generated from the formula catalogue and TypeScript API. */
export interface FormulaDescriptor {
  /** Stable primary formula ID. */
  readonly id: string;
  /** Owning domain identifier. */
  readonly domainId: string;
  /** Human-readable domain name. */
  readonly domainName: string;
  /** Broad ownership category. */
  readonly domainCategory: FormulaDomainCategory;
  /** Human-readable formula title. */
  readonly name: string;
  /** Definition, formula purpose, or convention supplied by the catalogue. */
  readonly description: string;
  /** Source-register identifiers, such as S01 or S44. */
  readonly sourceIds: readonly string[];
  /** Formula implementation state. */
  readonly implementationStatus: FormulaImplementationStatus;
  /** Independent reference/invariant validation state. */
  readonly validationStatus: FormulaValidationStatus;
  /** Aggregate compatibility across the operation descriptors. */
  readonly mcpCompatibility: "direct" | "partial" | "adapter-required" | "unsupported";
  /** One or more operations associated with this formula ID. */
  readonly operations: readonly FormulaOperationDescriptor[];
  /** Human-maintained catalogue source location. */
  readonly source: {
    readonly path: "docs/FORMULA_CATALOG.md";
    readonly line: number;
  };
}

/** Static taxonomy metadata for a QuantiFi financial or mathematical domain. */
export interface FormulaDomainDescriptor {
  /** Stable package/domain identifier. */
  readonly id: string;
  /** Human-readable name. */
  readonly name: string;
  /** Broad ownership category. */
  readonly category: FormulaDomainCategory;
  /** Concise statement of the domain's scope. */
  readonly summary: string;
  /** Public package import path, when this domain has a dedicated subpath. */
  readonly importPath?: string;
}

/** Domain summary enriched with the current catalogue formula counts. */
export interface FormulaDomainSummary extends FormulaDomainDescriptor {
  /** Number of formula descriptors currently associated with this domain. */
  readonly formulaCount: number;
  /** Number of descriptors whose implementation status is implemented. */
  readonly implementedFormulaCount: number;
  /** Number of descriptors explicitly marked validated. */
  readonly validatedFormulaCount: number;
}

/** Optional filters for listing formula descriptors. */
export interface FormulaCatalogListOptions {
  /** Exact domain identifier. */
  readonly domainId?: string;
  /** Implementation status filter. */
  readonly implementationStatus?: FormulaImplementationStatus;
  /** Validation status filter. */
  readonly validationStatus?: FormulaValidationStatus;
  /** Aggregate MCP compatibility filter. */
  readonly mcpCompatibility?: FormulaDescriptor["mcpCompatibility"];
}

/** Aggregate metadata for the current generated catalogue snapshot. */
export interface FormulaCatalogStats {
  /** Catalogue schema version. */
  readonly schemaVersion: typeof FORMULA_CATALOG_SCHEMA_VERSION;
  /** Number of distinct formula IDs. */
  readonly formulaCount: number;
  /** Number of formula descriptors marked implemented. */
  readonly implementedFormulaCount: number;
  /** Number of formula descriptors marked validated. */
  readonly validatedFormulaCount: number;
  /** Number of planned formula descriptors. */
  readonly plannedFormulaCount: number;
  /** Number of deferred formula descriptors. */
  readonly deferredFormulaCount: number;
  /** Number of operation references. */
  readonly operationCount: number;
  /** Number of directly JSON-compatible operations. */
  readonly directOperationCount: number;
  /** Number of operations that require specialized adaptation. */
  readonly adapterRequiredOperationCount: number;
}
