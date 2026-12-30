#!/usr/bin/env node

/**
 * QuantiFi CLI — invoke the same public calculation APIs used by JavaScript consumers.
 *
 * Examples:
 *   npx @thezelijah/quanti-fi --help
 *   quantifi arithmetic square-root --value 16
 *   quantifi basic-finance ratio --numerator 12 --denominator 4
 */

import { Command, CommanderError } from "commander";
import { readFile } from "node:fs/promises";
import { realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { getCliCatalog, operationSignature } from "./cli-core/catalog.js";
import { buildInvocationArguments, buildReceiverInput, parseCliValue } from "./cli-core/arguments.js";
import { printFailure, printResult } from "./cli-core/output.js";
import type {
  CliDomain,
  CliInvocationOptions,
  CliOperation,
  CliOutputFormat,
} from "./cli-core/types.js";

const RESERVED_OPTION_KEYS = new Set([
  "argsJson",
  "paramsJson",
  "inputFile",
  "receiverJson",
  "param",
  "parameters",
  "noColor",
  "help",
  "version",
  "format",
  "json",
  "color",
  "compact",
]);

interface OptionBinding {
  /** Commander option key, e.g. `periodsPerYear`. */
  optionKey: string;
  /** Original JavaScript parameter or destructured property name. */
  parameterKey: string;
}

function kebabCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
}

function optionKey(value: string): string {
  return value.replace(/-([a-z0-9])/g, (_match, letter: string) => letter.toUpperCase());
}

function findDomain(catalog: CliDomain[], value: string): CliDomain | undefined {
  const normalized = value.toLowerCase();
  return catalog.find((item) =>
    item.commandName.toLowerCase() === normalized ||
    item.name.toLowerCase() === normalized,
  );
}

function findOperation(domain: CliDomain, value: string): CliOperation | undefined {
  const normalized = value.toLowerCase();
  return domain.operations.find((item) =>
    item.commandName.toLowerCase() === normalized ||
    item.name.toLowerCase() === normalized,
  );
}

function addParameterOptions(command: Command, operation: CliOperation): OptionBinding[] {
  const bindings: OptionBinding[] = [];
  const used = new Set<string>();

  for (const parameter of operation.parameters) {
    const keys = parameter.properties.length > 0
      ? parameter.properties
      : [parameter.name];

    for (const key of keys) {
      if (!key || used.has(key)) continue;
      used.add(key);

      const normalized = kebabCase(key);
      const reserved = RESERVED_OPTION_KEYS.has(optionKey(normalized));
      const flagName = reserved ? `arg-${normalized}` : normalized;
      const bindingKey = optionKey(flagName);

      command.option(
        `--${flagName} <value>`,
        parameter.properties.length > 0
          ? `Value for the ${key} field of the input object.`
          : `Value for the ${key} parameter.`,
        parseCliValue,
      );

      bindings.push({
        optionKey: bindingKey,
        parameterKey: key,
      });
    }
  }

  return bindings;
}

function collectInvocationOptions(
  options: Record<string, unknown>,
  bindings: OptionBinding[],
): CliInvocationOptions {
  const values: Record<string, unknown> = {};

  for (const binding of bindings) {
    if (Object.hasOwn(options, binding.optionKey)) {
      values[binding.parameterKey] = options[binding.optionKey];
    }
  }

  const requestedFormat = options.format;
  let format: CliOutputFormat =
    requestedFormat === "json" || requestedFormat === "both"
      ? requestedFormat
      : "human";

  if (options.json === true) format = "json";

  return {
    ...(typeof options.argsJson === "string" ? { argsJson: options.argsJson } : {}),
    ...(typeof options.paramsJson === "string" ? { paramsJson: options.paramsJson } : {}),
    ...(typeof options.inputFile === "string" ? { inputFile: options.inputFile } : {}),
    ...(typeof options.receiverJson === "string" ? { receiverJson: options.receiverJson } : {}),
    ...(Array.isArray(options.param)
      ? { parameters: options.param.filter((item): item is string => typeof item === "string") }
      : {}),
    format,
    color: options.color !== false && process.env.NO_COLOR === undefined,
    compact: options.compact === true,
    values,
  };
}

function addCommonOptions(command: Command): Command {
  return command
    .option("--args-json <json>", "Pass positional arguments as a JSON array.")
    .option("--params-json <json>", "Pass named parameters as a JSON object.")
    .option("--input-file <path>", "Read named parameters or positional arguments from a JSON file.")
    .option("--receiver-json <json>", 'Create an instance receiver using {"$factory":"create","args":[...]}, or {"$constructor":true,"args":[...]}.')
    .option("--param <name=value>", "Add a named parameter; repeat for multiple fields.", (value: string, previous: string[] = []) => [...previous, value], [])
    .option("--format <format>", "Output format: human, json, or both.", (value: string) => {
      if (value !== "human" && value !== "json" && value !== "both") {
        throw new Error('--format must be "human", "json", or "both".');
      }
      return value;
    }, "human")
    .option("--json", "Alias for --format json.")
    .option("--no-color", "Disable terminal colors.")
    .option("--compact", "Emit compact JSON when using json/both output.");
}

async function executeOperation(
  operation: CliOperation,
  options: Record<string, unknown>,
  bindings: OptionBinding[],
  displayPath: string,
): Promise<void> {
  let format: CliOutputFormat = "human";

  try {
    const invocation = collectInvocationOptions(options, bindings);
    format = invocation.format;
    if (operation.requiresReceiver && invocation.receiverJson === undefined) {
      throw new Error(`${operation.path} is an instance method. Use --receiver-json to create its receiver.`);
    }
    if (!operation.requiresReceiver && invocation.receiverJson !== undefined) {
      throw new Error("--receiver-json is only valid for instance-method calculations.");
    }
    const receiver = operation.requiresReceiver
      ? buildReceiverInput(invocation.receiverJson)
      : undefined;
    const args = await buildInvocationArguments(operation, invocation);
    const value = await operation.invoke(args, receiver);
    printResult(displayPath, value, invocation.format, invocation.color, invocation.compact);
    process.exitCode = 0;
  } catch (error) {
    printFailure(error, format);
    process.exitCode = 1;
  }
}

function addOperationOptions(command: Command, operation: CliOperation, domainCommand: string): OptionBinding[] {
  const bindings = addParameterOptions(command, operation);
  addCommonOptions(command);

  command
    .description(
      `Invoke ${operation.path}(${operationSignature(operation)}). The original QuantiFi return value is preserved.`,
    )
    .addHelpText(
      "after",
      `\nParameter values may be supplied as flags, --param name=value, --params-json, --args-json, or --input-file.\n${operation.requiresReceiver ? "\nThis instance method also requires --receiver-json with a $factory or $constructor descriptor.\n" : ""}\nExample:\n  quantifi ${domainCommand} ${operation.commandName} --help\n`,
    )
    .action(async (options: Record<string, unknown>) => {
      await executeOperation(operation, options, bindings, `${domainCommand}.${operation.commandName}`);
    });

  if (operation.name !== operation.commandName) command.alias(operation.name);
  return bindings;
}

function printDomains(catalog: CliDomain[], json: boolean): void {
  if (json) {
    process.stdout.write(JSON.stringify(
      catalog.map((item) => ({
        domain: item.name,
        command: item.commandName,
        operations: item.operations.map((operation) => operation.name),
      })),
      null,
      2,
    ) + "\n");
    return;
  }

  process.stdout.write("QuantiFi domains and mathematical foundations\n");
  for (const item of catalog) {
    process.stdout.write(
      `  ${item.commandName.padEnd(28)} ${String(item.operations.length).padStart(3)} operations  ${item.description}\n`,
    );
  }
}

function printOperations(domain: CliDomain, json: boolean): void {
  if (json) {
    process.stdout.write(JSON.stringify(
      domain.operations.map((item) => ({
        name: item.name,
        command: item.commandName,
        signature: operationSignature(item),
        path: item.path,
      })),
      null,
      2,
    ) + "\n");
    return;
  }

  process.stdout.write(`${domain.name} — ${domain.operations.length} operations\n`);
  for (const item of domain.operations) {
    const signature = operationSignature(item);
    process.stdout.write(
      `  ${item.commandName.padEnd(34)} ${signature}\n`,
    );
  }
}

function printDescription(
  domain: CliDomain,
  operation: CliOperation | undefined,
  json: boolean,
): void {
  if (!operation) {
    printOperations(domain, json);
    return;
  }

  const details = {
    domain: domain.name,
    operation: operation.name,
    command: operation.commandName,
    path: operation.path,
    signature: operationSignature(operation),
    requiresReceiver: Boolean(operation.requiresReceiver),
    receiverName: operation.receiverName,
    parameters: operation.parameters.map((parameter) => ({
      name: parameter.name,
      optional: parameter.optional,
      objectProperties: parameter.properties,
    })),
  };

  if (json) {
    process.stdout.write(JSON.stringify(details, null, 2) + "\n");
    return;
  }

  process.stdout.write(`${details.path} ${details.signature}\n`);
  process.stdout.write("Flags are generated from the JavaScript function parameter names.\n");
  for (const parameter of details.parameters) {
    const names = parameter.objectProperties.length > 0
      ? parameter.objectProperties.map((name) => `--${kebabCase(name)}`).join(", ")
      : `--${kebabCase(parameter.name)}`;
    process.stdout.write(`  ${names.padEnd(36)} ${parameter.optional ? "optional" : "required"}\n`);
  }
}

function addDomainCommands(program: Command, catalog: CliDomain[]): void {
  const reserved = new Set(["domains", "operations", "describe", "run", "help", "version"]);

  for (const item of catalog) {
    if (reserved.has(item.commandName)) continue;

    const parent = program
      .command(item.commandName)
      .description(`${item.description} Use --help to list calculations.`)
      .addHelpText(
        "after",
        `\nAvailable operations:\n${item.operations.map((operation) => `  ${operation.commandName}`).join("\n")}\n`,
      );

    if (item.name !== item.commandName && !item.name.includes(".")) parent.alias(item.name);

    for (const operation of item.operations) {
      const child = parent.command(operation.commandName);
      addOperationOptions(child, operation, item.commandName);
    }

    parent.action(() => {
      printOperations(item, false);
    });
  }
}

/** Build the Commander program; exported so Vitest exercises the real parser. */
export function createProgram(version = "0.1.0"): Command {
  const catalog = getCliCatalog();
  const program = new Command();

  program
    .name("quantifi")
    .description(
      "QuantiFi CLI — run every exported domain and mathematical calculation from the terminal.",
    )
    .version(version)
    .exitOverride()
    .showHelpAfterError()
    .showSuggestionAfterError()
    .addHelpText(
      "after",
      `\nQuick start:\n  npx @thezelijah/quanti-fi --help\n  quantifi domains\n  quantifi basic-finance ratio --numerator 12 --denominator 4\n  quantifi arithmetic square-root --value 16\n\nOutput:\n  --format human   formatted terminal output (default)\n  --format json    original calculation return value as JSON on stdout\n  --format both    human output on stderr and raw JSON on stdout\n`,
    );

  program
    .command("domains")
    .description("List all CLI namespaces and the number of available operations.")
    .option("--json", "Print the domain catalog as JSON.")
    .action((options: { json?: boolean }) => printDomains(catalog, Boolean(options.json)));

  program
    .command("operations <domain>")
    .description("List every calculation available in a domain.")
    .option("--json", "Print the operation catalog as JSON.")
    .action((domainName: string, options: { json?: boolean }) => {
      const item = findDomain(catalog, domainName);
      if (!item) {
        process.stderr.write(`Unknown QuantiFi domain "${domainName}". Run "quantifi domains".\n`);
        process.exitCode = 2;
        return;
      }
      printOperations(item, Boolean(options.json));
    });

  program
    .command("describe <domain> [operation]")
    .description("Describe a domain or show one calculation's discovered parameter signature.")
    .option("--json", "Print the description as JSON.")
    .action((domainName: string, operationName: string | undefined, options: { json?: boolean }) => {
      const item = findDomain(catalog, domainName);
      if (!item) {
        process.stderr.write(`Unknown QuantiFi domain "${domainName}". Run "quantifi domains".\n`);
        process.exitCode = 2;
        return;
      }

      const selected = operationName ? findOperation(item, operationName) : undefined;
      if (operationName && !selected) {
        process.stderr.write(`Unknown operation "${operationName}" in ${item.name}. Run "quantifi operations ${item.commandName}".\n`);
        process.exitCode = 2;
        return;
      }
      printDescription(item, selected, Boolean(options.json));
    });

  const run = program
    .command("run <domain> <operation>")
    .description("Run a calculation by domain and operation name.")
    .allowUnknownOption(false);
  addCommonOptions(run);
  run.action(async (
    domainName: string,
    operationName: string,
    options: Record<string, unknown>,
  ) => {
    const item = findDomain(catalog, domainName);
    if (!item) {
      process.stderr.write(`Unknown QuantiFi domain "${domainName}". Run "quantifi domains".\n`);
      process.exitCode = 2;
      return;
    }
    const operation = findOperation(item, operationName);
    if (!operation) {
      process.stderr.write(`Unknown operation "${operationName}" in ${item.name}.\n`);
      process.exitCode = 2;
      return;
    }
    const bindings: OptionBinding[] = [];
    await executeOperation(operation, options, bindings, `${item.commandName}.${operation.commandName}`);
  });

  addDomainCommands(program, catalog);
  return program;
}

/** Parse argv and return an exit code instead of terminating the host process. */
export async function runProgram(
  program: Command,
  argv: string[] = process.argv,
): Promise<number> {
  process.exitCode = undefined;

  try {
    await program.parseAsync(argv);
    return Number(process.exitCode ?? 0);
  } catch (error) {
    if (error instanceof CommanderError) {
      if (error.exitCode === 0) {
        process.exitCode = 0;
        return 0;
      }
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 2;
      return 2;
    }

    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 2;
    return 2;
  }
}

/** Resolve the installed package version for the --version flag. */
export async function getPackageVersion(): Promise<string> {
  const packagePath = resolve(dirname(fileURLToPath(import.meta.url)), "../package.json");
  try {
    const packageJson = JSON.parse(await readFile(packagePath, "utf8")) as {
      version?: string;
    };
    return packageJson.version ?? "unknown";
  } catch {
    return "unknown";
  }
}

/** Production CLI entrypoint. */
export async function main(argv: string[] = process.argv): Promise<void> {
  const version = await getPackageVersion();
  await runProgram(createProgram(version), argv);
}

function isDirectCliExecution(): boolean {
  const argvEntry = process.argv[1];
  if (!argvEntry) return false;

  const moduleEntry = fileURLToPath(import.meta.url);
  try {
    return realpathSync(argvEntry) === realpathSync(moduleEntry);
  } catch {
    return resolve(argvEntry) === resolve(moduleEntry);
  }
}

if (isDirectCliExecution()) {
  main().catch((error: unknown) => {
    printFailure(error, "human");
    process.exitCode = 2;
  });
}
