import { QuantiFiError } from "../../errors/quanti-fi-error.js";
import { QUANTIFI_PAYLOAD_SCHEMA, type PayloadEnvelope, type PayloadParseOptions } from "./payload-types.js";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Parses an untrusted JSON string or object into a validated envelope.
 * The data field intentionally remains unknown; callers must validate domain data separately.
 */
export function parsePayload<TKind extends string = string>(
  input: unknown,
  options: PayloadParseOptions = {},
): PayloadEnvelope<TKind, unknown> {
  let value = input;
  if (typeof input === "string") {
    try {
      value = JSON.parse(input) as unknown;
    } catch (cause) {
      throw new QuantiFiError("INVALID_PAYLOAD", "Payload string is not valid JSON.", { path: "$" }, { cause });
    }
  }
  if (!isPlainRecord(value)) {
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload must be a plain object.", { path: "$" });
  }
  if (value.schema !== QUANTIFI_PAYLOAD_SCHEMA) {
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload schema identifier is missing or unsupported.", { path: "schema" });
  }
  if (typeof value.kind !== "string" || !/^[a-z][a-z0-9.-]*$/.test(value.kind)) {
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload kind is invalid.", { path: "kind" });
  }
  if (options.expectedKind !== undefined && value.kind !== options.expectedKind) {
    throw new QuantiFiError("UNKNOWN_PAYLOAD_KIND", "Payload kind does not match the expected kind.", {
      path: "kind", expected: options.expectedKind, actual: value.kind,
    });
  }
  if (!Number.isSafeInteger(value.version) || (value.version as number) < 1) {
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload version must be a positive safe integer.", { path: "version" });
  }
  if (!Object.prototype.hasOwnProperty.call(value, "data")) {
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload data field is required.", { path: "data" });
  }
  if (options.supportedVersions && !options.supportedVersions.includes(value.version as number)) {
    throw new QuantiFiError("UNSUPPORTED_PAYLOAD_VERSION", "Payload version is not supported.", {
      path: "version", version: value.version,
    });
  }
  return Object.freeze({
    schema: QUANTIFI_PAYLOAD_SCHEMA,
    kind: value.kind as TKind,
    version: value.version as number,
    data: value.data,
  });
}
