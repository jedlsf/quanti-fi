/**
 * Runtime catalog of QuantiFi's public calculation functions.
 *
 * The catalog is derived from the same exported façades used by SDK consumers.
 * It intentionally does not copy or reimplement financial formula logic.
 */

import { QuantiFi } from "../quanti-fi.js";
import * as RootExports from "../index.js";
import type {
  CliDomain,
  CliOperation,
  CliParameter,
  CliReceiverInput,
} from "./types.js";

type Callable = (...args: unknown[]) => unknown;
type Constructor = new (...args: unknown[]) => object;

function kebabCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
}

function splitParameters(source: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let round = 0;
  let curly = 0;
  let square = 0;
  let quote = "";
  let escaped = false;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index] ?? "";

    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = "";
      continue;
    }

    if (char === "'" || char === '"' || char === "`") {
      quote = char;
      continue;
    }

    if (char === "(") round += 1;
    else if (char === ")") round -= 1;
    else if (char === "{") curly += 1;
    else if (char === "}") curly -= 1;
    else if (char === "[") square += 1;
    else if (char === "]") square -= 1;
    else if (char === "," && round === 0 && curly === 0 && square === 0) {
      parts.push(source.slice(start, index).trim());
      start = index + 1;
    }
  }

  const last = source.slice(start).trim();
  if (last) parts.push(last);
  return parts;
}

function parameterList(fn: Callable): string {
  const source = Function.prototype.toString.call(fn);
  const open = source.indexOf("(");

  if (open >= 0) {
    let depth = 0;
    let quote = "";
    let escaped = false;

    for (let index = open; index < source.length; index += 1) {
      const char = source[index] ?? "";

      if (quote) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === quote) quote = "";
        continue;
      }

      if (char === "'" || char === '"' || char === "`") {
        quote = char;
        continue;
      }

      if (char === "(") depth += 1;
      else if (char === ")") {
        depth -= 1;
        if (depth === 0) return source.slice(open + 1, index);
      }
    }
  }

  const arrow = source.indexOf("=>");
  if (arrow >= 0) {
    const left = source.slice(0, arrow).trim().replace(/^async\s+/, "");
    return left.startsWith("(") && left.endsWith(")")
      ? left.slice(1, -1)
      : left;
  }

  return "";
}

function parameterProperties(pattern: string): string[] {
  const body = pattern.trim().replace(/^\{/, "").replace(/\}$/, "");
  return splitParameters(body)
    .map((property) => {
      const clean = property.replace(/^\.\.\./, "").split("=")[0]?.trim() ?? "";
      const key = clean.split(":")[0]?.trim() ?? "";
      return /^[A-Za-z_$][\w$]*$/.test(key) ? key : "";
    })
    .filter(Boolean);
}

function describeParameters(fn: Callable): CliParameter[] {
  return splitParameters(parameterList(fn)).map((raw, index) => {
    const clean = raw.replace(/^\.\.\./, "").trim();
    const optional = clean.includes("=");

    if (clean.startsWith("{")) {
      return {
        name: "input",
        optional,
        properties: parameterProperties(clean),
      };
    }

    const name = clean.split("=")[0]?.trim() ?? "";
    return {
      name: /^[A-Za-z_$][\w$]*$/.test(name) ? name : `arg${index + 1}`,
      optional,
      properties: [],
    };
  });
}

function isClass(value: unknown): value is Constructor {
  return (
    typeof value === "function" &&
    /^\s*class\s/.test(Function.prototype.toString.call(value))
  );
}

function operation(
  owner: object | Function,
  name: string,
  value: Callable,
  path: string,
): CliOperation {
  return {
    name,
    commandName: kebabCase(name),
    path,
    parameters: describeParameters(value),
    invoke(args: unknown[]): unknown {
      return Reflect.apply(value, owner, args);
    },
  };
}

function staticOperations(
  namespace: object | Function,
  path: string,
): CliOperation[] {
  return Object.getOwnPropertyNames(namespace)
    .filter((name) => name !== "constructor" && !name.startsWith("_"))
    .flatMap((name) => {
      const descriptor = Object.getOwnPropertyDescriptor(namespace, name);
      const value = descriptor?.value;
      if (typeof value !== "function" || isClass(value)) return [];
      return [operation(namespace, name, value as Callable, path)];
    });
}

function instanceOperations(
  constructor: Constructor,
  path: string,
): CliOperation[] {
  const prototype = constructor.prototype as object;
  return Object.getOwnPropertyNames(prototype)
    .filter((name) =>
      name !== "constructor" &&
      !name.startsWith("_") &&
      !name.startsWith("#"),
    )
    .flatMap((name) => {
      const descriptor = Object.getOwnPropertyDescriptor(prototype, name);
      const method = descriptor?.value;
      if (typeof method !== "function") return [];

      const callable = method as Callable;
      return [{
        name,
        commandName: kebabCase(name),
        path: `${path}.${name}`,
        parameters: describeParameters(callable),
        requiresReceiver: true,
        receiverName: constructor.name,
        async invoke(args: unknown[], receiver?: CliReceiverInput): Promise<unknown> {
          if (!receiver) {
            throw new Error(
              `${path}.${name} is an instance method. Supply --receiver-json with a $factory or $constructor descriptor.`,
            );
          }

          let instance: object;
          if (receiver.factory) {
            const factory = Object.getOwnPropertyDescriptor(
              constructor,
              receiver.factory,
            )?.value;
            if (typeof factory !== "function") {
              throw new Error(
                `Unknown factory "${receiver.factory}" on ${constructor.name}.`,
              );
            }
            const created: unknown = await Reflect.apply(factory, constructor, receiver.args);
            if (typeof created !== "object" || created === null) {
              throw new Error(
                `Factory ${constructor.name}.${receiver.factory} did not return an object instance.`,
              );
            }
            instance = created;
          } else if (receiver.construct === true) {
            instance = Reflect.construct(constructor, receiver.args) as object;
          } else {
            throw new Error(
              'The --receiver-json object must include "$factory" or "$constructor": true.',
            );
          }

          return Reflect.apply(method, instance, args);
        },
      }];
    });
}

function moduleOperations(
  namespace: Record<string, unknown>,
  path: string,
): CliOperation[] {
  return Object.entries(namespace).flatMap(([name, value]) => {
    if (typeof value !== "function" || isClass(value)) return [];
    return [operation(namespace, name, value as Callable, path)];
  });
}

function domain(
  name: string,
  value: unknown,
  description: string,
  commandName?: string,
): CliDomain | undefined {
  let operations: CliOperation[] = [];

  if (isClass(value)) {
    operations = [
      ...staticOperations(value, name),
      ...instanceOperations(value, name),
    ];
  } else if (typeof value === "object" && value !== null) {
    const namespace = value as Record<string, unknown>;
    operations = moduleOperations(namespace, name);

    for (const [exportName, exported] of Object.entries(namespace)) {
      if (!isClass(exported)) continue;
      const childName = `${name}.${exportName}`;
      operations.push(
        ...staticOperations(exported, childName),
        ...instanceOperations(exported, childName),
      );
    }
  }

  const unique = new Map<string, CliOperation>();
  for (const item of operations) {
    if (!unique.has(item.commandName)) unique.set(item.commandName, item);
  }

  const result = [...unique.values()].sort((a, b) =>
    a.commandName.localeCompare(b.commandName),
  );
  if (result.length === 0) return undefined;

  return {
    name,
    commandName: commandName ?? kebabCase(name.replaceAll(".", "-")),
    description,
    operations: result,
  };
}

/** Return all callable operations exposed by QuantiFi's static façade and core barrel. */
export function getCliCatalog(): CliDomain[] {
  const result: CliDomain[] = [];

  for (const [name, value] of Object.entries(QuantiFi)) {
    const found = domain(name, value, `Public QuantiFi ${name} namespace.`);
    if (found) result.push(found);
  }

  const rootFunctions = moduleOperations(
    RootExports as unknown as Record<string, unknown>,
    "core",
  );
  if (rootFunctions.length > 0) {
    result.push({
      name: "core",
      commandName: "core",
      description: "Named functions exported from the QuantiFi package root.",
      operations: rootFunctions.sort((a, b) =>
        a.commandName.localeCompare(b.commandName),
      ),
    });
  }

  for (const [name, value] of Object.entries(RootExports)) {
    if (name === "QuantiFi" || !isClass(value)) continue;
    const child = domain(
      `core.${name}`,
      value,
      `Public ${name} class exports.`,
      kebabCase(`core-${name}`),
    );
    if (child) result.push(child);
  }

  const deduplicated = new Map<string, CliDomain>();
  for (const item of result) {
    if (!deduplicated.has(item.commandName)) {
      deduplicated.set(item.commandName, item);
    }
  }

  return [...deduplicated.values()].sort((a, b) =>
    a.commandName.localeCompare(b.commandName),
  );
}

/** Convert a JavaScript parameter description into a stable help signature. */
export function operationSignature(operationItem: CliOperation): string {
  return operationItem.parameters
    .map((parameter) => {
      const name = parameter.properties.length > 0
        ? `{${parameter.properties.join(", ")}}`
        : parameter.name;
      return parameter.optional ? `[${name}]` : `<${name}>`;
    })
    .join(" ");
}
