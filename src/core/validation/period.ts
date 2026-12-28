import { QuantiFiError } from "../errors/quanti-fi-error.js";

/**
 * Validates a whole-number period count or index.
 * @param value Candidate period count or index.
 * @param options Whether zero is permitted; defaults to true.
 * @returns The validated safe integer.
 */
export function assertPeriod(
  value: number,
  options: { readonly allowZero?: boolean } = {},
): number {
  const allowZero = options.allowZero ?? true;
  if (!Number.isSafeInteger(value) || value < (allowZero ? 0 : 1)) {
    throw new QuantiFiError("INVALID_PERIOD", "Period must be a safe integer in the permitted range.", { value, allowZero });
  }
  return value;
}
