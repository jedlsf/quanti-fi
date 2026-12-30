/**
 * Shared public types for the QuantiFi command-line interface.
 */

/** Output presentation selected for a calculation. */
export type CliOutputFormat = "human" | "json" | "both";

/** A runtime-discovered function parameter. */
export interface CliParameter {
  /** Original JavaScript parameter name, when it is a simple identifier. */
  name: string;
  /** Whether JavaScript declares a default value for this parameter. */
  optional: boolean;
  /** Property names exposed by an object-destructured first parameter. */
  properties: string[];
}

/** Runtime instructions for creating a value to use as an instance-method receiver. */
export interface CliReceiverInput {
  /** Static factory method to call instead of invoking the constructor directly. */
  factory?: string;
  /** Ordered arguments for the factory or constructor. */
  args: unknown[];
  /** Explicitly permit direct construction when no static factory is used. */
  construct?: boolean;
}

/** A callable calculation discovered from QuantiFi's public exports. */
export interface CliOperation {
  /** Original exported method or function name. */
  name: string;
  /** Commander-compatible kebab-case command name. */
  commandName: string;
  /** Human-readable namespace path. */
  path: string;
  /** Parameters inferred from the published JavaScript function signature. */
  parameters: CliParameter[];
  /** Whether the operation is an instance method requiring --receiver-json. */
  requiresReceiver?: boolean;
  /** Class name used to create an instance-method receiver. */
  receiverName?: string;
  /** Invoke the original public function or instance method. */
  invoke(args: unknown[], receiver?: CliReceiverInput): unknown | Promise<unknown>;
}

/** A discoverable CLI namespace, normally a QuantiFi domain or foundation. */
export interface CliDomain {
  /** CLI namespace path, including its display hierarchy. */
  name: string;
  /** Commander-compatible kebab-case command name. */
  commandName: string;
  /** Short explanation of where the namespace comes from. */
  description: string;
  /** Public calculation functions available under this namespace. */
  operations: CliOperation[];
}

/** Parsed arguments shared by every generic calculation command. */
export interface CliInvocationOptions {
  /** Explicit positional arguments encoded as a JSON array. */
  argsJson?: string;
  /** Named arguments encoded as a JSON object. */
  paramsJson?: string;
  /** Path to a UTF-8 JSON input file. */
  inputFile?: string;
  /** JSON description of an instance receiver factory or constructor. */
  receiverJson?: string;
  /** Repeated name=value entries. */
  parameters?: string[];
  /** Human, JSON-only, or split-channel output. */
  format: CliOutputFormat;
  /** Explicitly disable ANSI color output. */
  color: boolean;
  /** Emit compact rather than indented JSON. */
  compact: boolean;
  /** Dynamically collected named parameter flags. */
  values: Record<string, unknown>;
}
