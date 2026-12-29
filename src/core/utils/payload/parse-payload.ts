import { QuantiFiError } from "../../errors/quanti-fi-error.js";
import { assertArrayLength } from "../../validation/resource-limits.js";
import { QUANTIFI_PAYLOAD_SCHEMA, type PayloadEnvelope, type PayloadParseOptions } from "./payload-types.js";

const MAX_PAYLOAD_TEXT_LENGTH = 1_048_576;
const MAX_PAYLOAD_DEPTH = 32;
const MAX_PAYLOAD_NODES = 50_000;
const MAX_PAYLOAD_ARRAY_LENGTH = 10_000;
const MAX_PAYLOAD_OBJECT_KEYS = 512;
const MAX_PAYLOAD_KEY_LENGTH = 256;
const MAX_PAYLOAD_STRING_LENGTH = 65_536;
const MAX_PAYLOAD_TOTAL_STRING_LENGTH = 1_048_576;
const MAX_SUPPORTED_VERSIONS = 1_024;
const MAX_PAYLOAD_KIND_LENGTH = 128;

interface CloneState {
  nodes: number;
  stringCharacters: number;
  readonly ancestors: WeakSet<object>;
}

function invalidPayload(message: string, path: string): never {
  throw new QuantiFiError("INVALID_PAYLOAD", message, { path });
}

function resourceLimit(message: string, path: string, maximum: number, actual: number): never {
  throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", message, { path, maximum, actual });
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function accountString(value: string, state: CloneState, path: string, maximum: number): void {
  if (value.length > maximum) resourceLimit("Payload string exceeds the supported length.", path, maximum, value.length);
  state.stringCharacters += value.length;
  if (state.stringCharacters > MAX_PAYLOAD_TOTAL_STRING_LENGTH) {
    resourceLimit("Payload exceeds the total string and key character budget.", path, MAX_PAYLOAD_TOTAL_STRING_LENGTH, state.stringCharacters);
  }
}

function cloneJsonValue(value: unknown, state: CloneState, depth: number, path: string): unknown {
  state.nodes += 1;
  if (state.nodes > MAX_PAYLOAD_NODES) resourceLimit("Payload contains too many JSON values.", path, MAX_PAYLOAD_NODES, state.nodes);
  if (depth > MAX_PAYLOAD_DEPTH) resourceLimit("Payload nesting exceeds the supported depth.", path, MAX_PAYLOAD_DEPTH, depth);

  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "string") {
    accountString(value, state, path, MAX_PAYLOAD_STRING_LENGTH);
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) invalidPayload("Payload numbers must be finite.", path);
    if (Number.isInteger(value) && !Number.isSafeInteger(value)) {
      invalidPayload("Unsafe integer values must be represented as decimal strings to avoid JSON precision loss.", path);
    }
    return value;
  }
  if (typeof value !== "object") invalidPayload("Payload data must contain only JSON-compatible values.", path);
  if (state.ancestors.has(value)) invalidPayload("Payload data must not contain cycles.", path);

  state.ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) invalidPayload("Payload arrays must use the standard array prototype.", path);
      if (value.length > MAX_PAYLOAD_ARRAY_LENGTH) {
        resourceLimit("Payload array exceeds the supported item count.", path, MAX_PAYLOAD_ARRAY_LENGTH, value.length);
      }
      const keys = Reflect.ownKeys(value);
      if (keys.length !== value.length + 1 || keys.some((key) =>
        key !== "length" && (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key)))) {
        invalidPayload("Payload arrays must be dense and must not contain custom properties.", path);
      }
      const result: unknown[] = [];
      for (let index = 0; index < value.length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
        if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) {
          invalidPayload("Payload arrays must not contain accessors or sparse entries.", path + "[" + index + "]");
        }
        result.push(cloneJsonValue(descriptor.value, state, depth + 1, path + "[" + index + "]"));
      }
      return Object.freeze(result);
    }

    if (!isPlainRecord(value)) invalidPayload("Payload objects must be plain JSON records.", path);
    const keys = Reflect.ownKeys(value);
    if (keys.length > MAX_PAYLOAD_OBJECT_KEYS) {
      resourceLimit("Payload object contains too many properties.", path, MAX_PAYLOAD_OBJECT_KEYS, keys.length);
    }
    const result = Object.create(null) as Record<string, unknown>;
    for (const key of keys) {
      if (typeof key !== "string") invalidPayload("Payload objects must not contain symbol keys.", path);
      if (key.length > MAX_PAYLOAD_KEY_LENGTH) {
        resourceLimit("Payload property name exceeds the supported length.", path, MAX_PAYLOAD_KEY_LENGTH, key.length);
      }
      accountString(key, state, path, MAX_PAYLOAD_KEY_LENGTH);
      const childPath = path + "." + key;
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) {
        invalidPayload("Payload objects must not contain accessors or non-enumerable properties.", childPath);
      }
      result[key] = cloneJsonValue(descriptor.value, state, depth + 1, childPath);
    }
    return Object.freeze(result);
  } finally {
    state.ancestors.delete(value);
  }
}

function readEnvelopeProperty(record: Record<string, unknown>, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) {
    invalidPayload("Payload envelope fields must be own enumerable data properties.", key);
  }
  return descriptor.value;
}

/**
 * Parses untrusted JSON text or an object into a bounded, defensive immutable snapshot.
 * Data remains unknown to callers and still requires domain-specific validation.
 */
export function parsePayload<TKind extends string = string>(
  input: unknown,
  options: PayloadParseOptions = {},
): PayloadEnvelope<TKind, unknown> {
  let value = input;
  if (typeof input === "string") {
    if (input.length > MAX_PAYLOAD_TEXT_LENGTH) {
      resourceLimit("Payload JSON text exceeds the supported size.", "$", MAX_PAYLOAD_TEXT_LENGTH, input.length);
    }
    try {
      value = JSON.parse(input) as unknown;
    } catch (cause) {
      throw new QuantiFiError("INVALID_PAYLOAD", "Payload string is not valid JSON.", { path: "$" }, { cause });
    }
  }

  try {
    if (!isPlainRecord(value)) invalidPayload("Payload must be a plain object.", "$");
    const envelopeKeys = Reflect.ownKeys(value);
    const allowed = ["schema", "kind", "version", "data"];
    if (envelopeKeys.length !== allowed.length || envelopeKeys.some((key) =>
      typeof key !== "string" || !allowed.includes(key))) {
      invalidPayload("Payload envelope must contain only schema, kind, version, and data fields.", "$");
    }

    const schema = readEnvelopeProperty(value, "schema");
    const kind = readEnvelopeProperty(value, "kind");
    const version = readEnvelopeProperty(value, "version");
    const data = readEnvelopeProperty(value, "data");

    if (schema !== QUANTIFI_PAYLOAD_SCHEMA) invalidPayload("Payload schema identifier is missing or unsupported.", "schema");
    if (typeof kind !== "string" || kind.length > MAX_PAYLOAD_KIND_LENGTH || !/^[a-z][a-z0-9.-]*$/.test(kind)) {
      invalidPayload("Payload kind is invalid.", "kind");
    }
    if (options.expectedKind !== undefined && kind !== options.expectedKind) {
      throw new QuantiFiError("UNKNOWN_PAYLOAD_KIND", "Payload kind does not match the expected kind.", {
        path: "kind", expected: options.expectedKind, actual: kind,
      });
    }
    if (!Number.isSafeInteger(version) || (version as number) < 1) {
      invalidPayload("Payload version must be a positive safe integer.", "version");
    }
    if (options.supportedVersions !== undefined) {
      assertArrayLength(options.supportedVersions, "supportedVersions", MAX_SUPPORTED_VERSIONS);
      if (options.supportedVersions.some((supported) => !Number.isSafeInteger(supported) || supported < 1)) {
        throw new QuantiFiError("INVALID_ARGUMENT", "Supported payload versions must be positive safe integers.");
      }
      if (!options.supportedVersions.includes(version as number)) {
        throw new QuantiFiError("UNSUPPORTED_PAYLOAD_VERSION", "Payload version is not supported.", {
          path: "version", version,
        });
      }
    }

    const state: CloneState = { nodes: 0, stringCharacters: 0, ancestors: new WeakSet<object>() };
    const clonedData = cloneJsonValue(data, state, 0, "data");
    return Object.freeze({
      schema: QUANTIFI_PAYLOAD_SCHEMA,
      kind: kind as TKind,
      version: version as number,
      data: clonedData,
    });
  } catch (cause) {
    if (cause instanceof QuantiFiError) throw cause;
    throw new QuantiFiError("INVALID_PAYLOAD", "Payload contains an unsafe or unsupported object structure.", { path: "$" }, { cause });
  }
}
