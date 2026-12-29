/** Stable machine-readable error codes emitted by QuantiFi primitives. */
export type QuantiFiErrorCode =
  | "INVALID_ARGUMENT"
  | "RESOURCE_LIMIT_EXCEEDED"
  | "INVALID_NUMBER"
  | "NON_FINITE_NUMBER"
  | "DIVISION_BY_ZERO"
  | "INVALID_PERIOD"
  | "INVALID_DATE"
  | "CURRENCY_MISMATCH"
  | "EMPTY_COLLECTION"
  | "INVALID_MATRIX"
  | "NOT_POSITIVE_DEFINITE"
  | "SINGULAR_MATRIX"
  | "INVALID_BRACKET"
  | "INVALID_PAYLOAD"
  | "UNKNOWN_PAYLOAD_KIND"
  | "UNSUPPORTED_PAYLOAD_VERSION"
  | "MIGRATION_NOT_FOUND"
  | "AMBIGUOUS_MIGRATION"
  | "MIGRATION_FAILED"
  | "INVALID_TAX_PROFILE"
  | "INVALID_TAX_RULE"
  | "INVALID_TAX_CONTEXT"
  | "INVALID_TAX_APPLICATION"
  | "TAX_RULE_NOT_FOUND"
  | "TAX_RULE_AMBIGUOUS"
  | "TAX_EFFECTIVE_DATE_REQUIRED"
  | "UNSUPPORTED_TAX_BASE";

/** Error thrown when a QuantiFi input or calculation violates a documented contract. */
export class QuantiFiError extends Error {
  /** Stable machine-readable error identifier suitable for caller-side handling. */
  public readonly code: QuantiFiErrorCode;
  /** Optional structured details; copied and frozen when the error is created. */
  public readonly context: Readonly<Record<string, unknown>>;

  /**
   * Creates a typed QuantiFi error.
   * @param code Stable machine-readable error code.
   * @param message Human-readable explanation.
   * @param context Optional structured diagnostic details.
   * @param options Optional native Error options, including a cause.
   */
  public constructor(
    code: QuantiFiErrorCode,
    message: string,
    context: Readonly<Record<string, unknown>> = {},
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "QuantiFiError";
    this.code = code;
    this.context = Object.freeze({ ...context });
  }
}