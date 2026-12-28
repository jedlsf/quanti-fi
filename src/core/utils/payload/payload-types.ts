/** Stable schema identifier for QuantiFi's versioned payload envelope. */
export const QUANTIFI_PAYLOAD_SCHEMA = "@thezelijah/quanti-fi";

/** Versioned envelope used for caller-owned, serializable QuantiFi data. */
export interface PayloadEnvelope<TKind extends string = string, TData = unknown> {
  /** Stable payload kind identifier. */
  readonly schema: typeof QUANTIFI_PAYLOAD_SCHEMA;
  /** Stable payload kind identifier. */
  readonly kind: TKind;
  /** Positive integer schema version. */
  readonly version: number;
  /** Domain data; parsing leaves this value unknown until separately validated. */
  readonly data: TData;
}

/** Runtime checks accepted by the payload parser. */
export interface PayloadParseOptions {
  /** Optional required payload kind. */
  readonly expectedKind?: string;
  /** Optional allow-list of supported schema versions. */
  readonly supportedVersions?: readonly number[];
}

/** Structured diagnostic emitted when payload inspection fails. */
export interface PayloadDiagnostic {
  /** Stable machine-readable diagnostic code. */
  readonly code: string;
  /** Human-readable diagnostic explanation. */
  readonly message: string;
  /** JSON-style path to the invalid field. */
  readonly path: string;
}

/** Result of inspecting an untrusted payload. */
export interface PayloadInspection {
  /** Whether the payload passed envelope validation. */
  readonly valid: boolean;
  /** Validation diagnostics; empty for a valid payload. */
  readonly diagnostics: readonly PayloadDiagnostic[];
  /** Parsed envelope when validation succeeds. */
  readonly envelope?: PayloadEnvelope;
}

/** Pure migration from one payload version to a later version of the same kind. */
export interface PayloadMigration<TFrom = unknown, TTo = unknown> {
  /** Payload kind handled by this migration. */
  readonly kind: string;
  /** Exact source version accepted by this migration. */
  readonly fromVersion: number;
  /** Target version emitted by this migration. */
  readonly toVersion: number;
  /** Pure transformation of the domain data. */
  readonly migrate: (data: TFrom) => TTo;
}
