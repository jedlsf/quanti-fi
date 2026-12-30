/** Public building blocks for the QuantiFi CLI and its automated tests. */
export { getCliCatalog, operationSignature } from "./catalog.js";
export { buildInvocationArguments, buildReceiverInput, hydrateInput, parseCliValue } from "./arguments.js";
export { printFailure, printHumanResult, printJsonResult, printResult, serializeRawResult } from "./output.js";
export type {
  CliDomain,
  CliInvocationOptions,
  CliOperation,
  CliOutputFormat,
  CliParameter,
  CliReceiverInput,
} from "./types.js";
