import { QuantiFiError } from "../errors/quanti-fi-error.js";

const MAX_COMBINATORIAL_ITERATIONS = 100_000;

function assertCount(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be a non-negative safe integer.", { field, value });
  }
  return value;
}

function assertWorkBound(value: number, field: string): void {
  if (value > MAX_COMBINATORIAL_ITERATIONS) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      field + " exceeds the supported work limit of " + MAX_COMBINATORIAL_ITERATIONS + ".",
      { field, value, limit: MAX_COMBINATORIAL_ITERATIONS },
    );
  }
}

/** Computes n! exactly as a bigint. Work is limited to 100,000 multiplicative steps. */
export function factorial(n: number): bigint {
  assertCount(n, "n");
  assertWorkBound(n, "n");
  let result = 1n;
  for (let factor = 2; factor <= n; factor += 1) result *= BigInt(factor);
  return result;
}

/** Computes the number of ordered selections without replacement: nPr. */
export function permutations(n: number, r: number): bigint {
  assertCount(n, "n");
  assertCount(r, "r");
  if (r > n) return 0n;
  assertWorkBound(r, "r");
  let result = 1n;
  for (let offset = 0; offset < r; offset += 1) result *= BigInt(n - offset);
  return result;
}

/** Computes ordered selections with replacement: n^r. By convention, 0^0 = 1 here. */
export function permutationsWithRepetition(n: number, r: number): bigint {
  assertCount(n, "n");
  assertCount(r, "r");
  assertWorkBound(r, "r");
  return BigInt(n) ** BigInt(r);
}

/** Computes the number of unordered selections without replacement: n choose r. */
export function combinations(n: number, r: number): bigint {
  assertCount(n, "n");
  assertCount(r, "r");
  if (r > n) return 0n;
  const count = Math.min(r, n - r);
  assertWorkBound(count, "min(r, n-r)");
  let result = 1n;
  for (let index = 1; index <= count; index += 1) {
    result = (result * BigInt(n - count + index)) / BigInt(index);
  }
  return result;
}

/** Computes unordered selections with replacement: (n+r-1) choose r. */
export function combinationsWithRepetition(n: number, r: number): bigint {
  assertCount(n, "n");
  assertCount(r, "r");
  if (r === 0) return 1n;
  if (n === 0) return 0n;
  const total = n + r - 1;
  if (!Number.isSafeInteger(total)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "n + r - 1 must be a safe integer.", { n, r });
  }
  return combinations(total, r);
}
