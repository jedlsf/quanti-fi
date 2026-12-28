/** Stable schema identifier for QuantiFi's versioned payload envelope. */
export const QUANTIFI_PAYLOAD_SCHEMA = "@thezelijah/quanti-fi";

/** Versioned envelope used for caller-owned, serializable QuantiFi data. */
export interface PayloadEnvelope<TKind extends string = string, TData = unknown> {
  readonly schema: typeof QUANTIFI_PAYLOAD_SCHEMA;
  readonly kind: TKind;
  readonly version: number;
  readonly data: TData;
}

/** Runtime checks accepted by the payload parser. */
export interface PayloadParseOptions {
  readonly expectedKind?: string;
  readonly supportedVersions?: readonly number[];
}

/** Structured diagnostic emitted when payload inspection fails. */
export interface PayloadDiagnostic {
  readonly code: string;
  readonly message: string;
  readonly path: string;
}

/** Result of inspecting an untrusted payload. */
export interface PayloadInspection {
  readonly valid: boolean;
  readonly diagnostics: readonly PayloadDiagnostic[];
  readonly envelope?: PayloadEnvelope;
}

/** Pure migration from one payload version to a later version of the same kind. */
export interface PayloadMigration<TFrom = unknown, TTo = unknown> {
  readonly kind: string;
  readonly fromVersion: number;
  readonly toVersion: number;
  readonly migrate: (data: TFrom) => TTo;
}
