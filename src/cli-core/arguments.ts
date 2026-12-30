/**
 * CLI input parsing and conversion helpers.
 *
 * Financial decimal inputs should normally be passed as JSON strings to avoid
 * introducing JavaScript number precision before QuantiFi receives them.
 */

import { readFile } from "node:fs/promises";
import { MajikMoney } from "@thezelijah/majik-money";
import type { CliOperation, CliInvocationOptions, CliReceiverInput } from "./types.js";

function parseJson(text: string, label: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON for ${label}: ${reason}`);
  }
}

/** Parse a flag value as JSON when it is a JSON scalar, array, or object. */
export function parseCliValue(value: string): unknown {
  const trimmed = value.trim();
  if (
    trimmed.startsWith('"') ||
    trimmed.startsWith("{") ||
    trimmed.startsWith("[") ||
    trimmed === "true" ||
    trimmed === "false" ||
    trimmed === "null" ||
    /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(trimmed)
  ) {
    return parseJson(trimmed, "parameter value");
  }
  return value;
}

/**
 * Convert tagged JSON values into runtime objects required by public QuantiFi APIs.
 *
 * MajikMoney is the only external runtime value with a package-level constructor
 * convention used throughout the financial domains. Other values are passed as
 * JSON-native objects and validated by the target API.
 */
export function hydrateInput(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(hydrateInput);
  if (typeof value !== "object" || value === null) return value;

  const record = value as Record<string, unknown>;
  if (Object.hasOwn(record, "$bigint")) {
    const integer = record.$bigint;
    const validInteger =
      (typeof integer === "string" && /^-?\d+$/.test(integer)) ||
      (typeof integer === "number" && Number.isSafeInteger(integer));
    if (!validInteger) {
      throw new Error('A "$bigint" input must be an integer string or safe integer number.');
    }
    return BigInt(integer);
  }

  if (record.$type === "bigint") {
    const integer = record.value;
    if (typeof integer !== "string" || !/^-?\d+$/.test(integer)) {
      throw new Error('A "$type": "bigint" input requires an integer string "value".');
    }
    return BigInt(integer);
  }

  const money = record.$money;
  if (typeof money === "object" && money !== null) {
    const details = money as Record<string, unknown>;
    if (details.amount === undefined || typeof details.currency !== "string") {
      throw new Error('A "$money" input requires "amount" and "currency".');
    }
    return MajikMoney.fromMajor(String(details.amount), details.currency);
  }

  if (record.$type === "MajikMoney") {
    if (record.amount === undefined || typeof record.currency !== "string") {
      throw new Error('A "$type": "MajikMoney" input requires "amount" and "currency".');
    }
    return MajikMoney.fromMajor(String(record.amount), record.currency);
  }

  return Object.fromEntries(
    Object.entries(record).map(([key, item]) => [key, hydrateInput(item)]),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mapNamedParameters(
  operation: CliOperation,
  values: Record<string, unknown>,
): unknown[] {
  if (operation.parameters.length === 1) {
    const parameter = operation.parameters[0];
    if (parameter?.properties.length) return [hydrateInput(values)];
    if (parameter && Object.hasOwn(values, parameter.name)) {
      return [hydrateInput(values[parameter.name])];
    }
    return [hydrateInput(values)];
  }

  const parameterNames = operation.parameters.map((parameter) => parameter.name);
  const matching = parameterNames.filter((name) => Object.hasOwn(values, name));
  if (matching.length === 0) {
    throw new Error(
      `Named input does not match the parameters for ${operation.path}.` +
      " Use the method's named flags or provide --args-json with a positional array.",
    );
  }

  const args = operation.parameters.map((parameter) =>
    Object.hasOwn(values, parameter.name)
      ? hydrateInput(values[parameter.name])
      : undefined,
  );

  while (args.length > 0 && args[args.length - 1] === undefined) args.pop();
  return args;
}

function parseParameterEntries(entries: string[]): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const entry of entries) {
    const separator = entry.indexOf("=");
    if (separator <= 0) {
      throw new Error(`Invalid --param "${entry}". Expected name=value.`);
    }
    const name = entry.slice(0, separator).trim();
    if (!/^[A-Za-z_$][\w$]*$/.test(name)) {
      throw new Error(`Invalid parameter name in --param "${entry}".`);
    }
    values[name] = parseCliValue(entry.slice(separator + 1));
  }
  return values;
}

/**
 * Parse an optional instance receiver descriptor.
 *
 * Supported forms:
 *   {"$factory":"create","args":[...]}
 *   {"$constructor":true,"args":[...]}
 */
export function buildReceiverInput(
  receiverJson?: string,
): CliReceiverInput | undefined {
  if (receiverJson === undefined) return undefined;
  const parsed = parseJson(receiverJson, "--receiver-json");
  if (!isRecord(parsed)) {
    throw new Error("--receiver-json must contain a JSON object.");
  }

  const rawArgs = parsed.args ?? [];
  if (!Array.isArray(rawArgs)) {
    throw new Error('The "args" field in --receiver-json must be a JSON array.');
  }

  const factory = parsed.$factory;
  const construct = parsed.$constructor === true;
  if (
    (factory !== undefined && (typeof factory !== "string" || factory.length === 0)) ||
    (factory === undefined && !construct) ||
    (factory !== undefined && construct)
  ) {
    throw new Error(
      'Use exactly one of "$factory": "<static method>" or "$constructor": true in --receiver-json.',
    );
  }

  return {
    ...(typeof factory === "string" ? { factory } : {}),
    ...(construct ? { construct: true } : {}),
    args: rawArgs.map(hydrateInput),
  };
}

/** Build the original ordered arguments for a discovered public API operation. */
export async function buildInvocationArguments(
  operation: CliOperation,
  options: CliInvocationOptions,
): Promise<unknown[]> {
  const hasParams = options.paramsJson !== undefined;
  const hasInputFile = options.inputFile !== undefined;
  const hasNamedFlags = Object.keys(options.values).length > 0;
  const hasParamEntries = (options.parameters?.length ?? 0) > 0;
  const hasArgs = options.argsJson !== undefined;

  const selected = [hasParams, hasInputFile, hasNamedFlags, hasParamEntries, hasArgs]
    .filter(Boolean).length;
  if (selected > 1) {
    throw new Error(
      "Choose one input source: parameter flags, --param, --params-json, --args-json, or --input-file.",
    );
  }

  if (hasArgs) {
    const parsed = parseJson(options.argsJson ?? "", "--args-json");
    if (!Array.isArray(parsed)) {
      throw new Error("--args-json must contain a JSON array of positional arguments.");
    }
    return parsed.map(hydrateInput);
  }

  if (hasParams) {
    const parsed = parseJson(options.paramsJson ?? "", "--params-json");
    if (!isRecord(parsed)) {
      throw new Error("--params-json must contain a JSON object of named parameters.");
    }
    return mapNamedParameters(operation, parsed);
  }

  if (hasInputFile) {
    const path = options.inputFile ?? "";
    const contents = await readFile(path, "utf8");
    const parsed = parseJson(contents, `input file "${path}"`);
    if (Array.isArray(parsed)) return parsed.map(hydrateInput);
    if (isRecord(parsed)) return mapNamedParameters(operation, parsed);
    throw new Error("The input file must contain a JSON object or positional JSON array.");
  }

  if (hasParamEntries) {
    return mapNamedParameters(
      operation,
      parseParameterEntries(options.parameters ?? []),
    );
  }

  const args: unknown[] = [];
  for (const parameter of operation.parameters) {
    if (parameter.properties.length > 0) {
      const object: Record<string, unknown> = {};
      for (const key of parameter.properties) {
        if (Object.hasOwn(options.values, key)) object[key] = options.values[key];
      }
      args.push(Object.keys(object).length > 0 ? hydrateInput(object) : undefined);
      continue;
    }

    const value = options.values[parameter.name];
    args.push(value === undefined ? undefined : hydrateInput(value));
  }

  while (args.length > 0 && args[args.length - 1] === undefined) args.pop();

  const missing = operation.parameters.findIndex((parameter, index) =>
    !parameter.optional && args[index] === undefined,
  );
  if (missing >= 0) {
    const parameter = operation.parameters[missing];
    const names = parameter?.properties.length
      ? parameter.properties.map((name) => `--${name}`).join(", ")
      : `--${parameter?.name ?? "arg"}`;
    throw new Error(
      `Missing required parameter ${names} for ${operation.path}. Use --help to see the signature.`,
    );
  }

  return args;
}
