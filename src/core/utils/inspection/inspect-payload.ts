import { QuantiFiError } from "../../errors/quanti-fi-error.js";
import { parsePayload } from "../payload/parse-payload.js";
import type { PayloadInspection, PayloadParseOptions } from "../payload/payload-types.js";

/** Inspects an untrusted payload and returns stable diagnostics instead of throwing. */
export function inspectPayload(input: unknown, options: PayloadParseOptions = {}): PayloadInspection {
  try {
    const envelope = parsePayload(input, options);
    return Object.freeze({ valid: true, diagnostics: Object.freeze([]), envelope });
  } catch (error) {
    const diagnostic = error instanceof QuantiFiError
      ? Object.freeze({
          code: error.code,
          message: error.message,
          path: typeof error.context.path === "string" ? error.context.path : "$",
        })
      : Object.freeze({
          code: "INVALID_PAYLOAD",
          message: error instanceof Error ? error.message : "Unknown payload inspection error.",
          path: "$",
        });
    return Object.freeze({ valid: false, diagnostics: Object.freeze([diagnostic]) });
  }
}
