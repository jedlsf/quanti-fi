import { QuantiFiError } from "../../errors/quanti-fi-error.js";
import { QUANTIFI_PAYLOAD_SCHEMA, type PayloadEnvelope } from "./payload-types.js";

/** Builds a validated, frozen payload envelope; data remains caller-owned. */
export function buildPayload<TKind extends string, TData>(input: {
  readonly kind: TKind;
  readonly version: number;
  readonly data: TData;
}): PayloadEnvelope<TKind, TData> {
  if (typeof input.kind !== "string" || input.kind.length > 128 || !/^[a-z][a-z0-9.-]*$/.test(input.kind)) {
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload kind must be a lower-case identifier.", { path: "kind" });
  }
  if (!Number.isSafeInteger(input.version) || input.version < 1) {
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload version must be a positive safe integer.", { path: "version" });
  }
  return Object.freeze({
    schema: QUANTIFI_PAYLOAD_SCHEMA,
    kind: input.kind,
    version: input.version,
    data: input.data,
  });
}
