import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Options for bounded IRR/XIRR candidate discovery. */
export interface IrrOptions {
  /** Inclusive lower candidate-rate bound; defaults to -0.999999. */
  readonly minRate?: DecimalInput;
  /** Inclusive upper candidate-rate bound; defaults to 10. */
  readonly maxRate?: DecimalInput;
  /** Number of evenly spaced scan intervals; defaults to 1024. */
  readonly scanIntervals?: number;
  /** Root and deduplication tolerance; defaults to 1e-18. */
  readonly tolerance?: DecimalInput;
  /** Maximum bisection iterations per bracket; defaults to 500. */
  readonly maxIterations?: number;
}

/** One root candidate discovered by an IRR/XIRR bounded scan. */
export interface IrrRootCandidate {
  /** Candidate periodic or annualized rate as a decimal fraction. */
  readonly rate: QuantiFiDecimalInstance;
  /** NPV/XNPV residual evaluated at the candidate rate. */
  readonly residual: QuantiFiDecimalInstance;
  /** Whether bisection or exact grid evaluation reached the requested tolerance. */
  readonly converged: boolean;
  /** Bisection iterations; exact grid roots require zero iterations. */
  readonly iterations: number;
  /** Lower rate bound used to identify the candidate. */
  readonly lowerBound: QuantiFiDecimalInstance;
  /** Upper rate bound used to identify the candidate. */
  readonly upperBound: QuantiFiDecimalInstance;
}

/** Result status for bounded IRR/XIRR root discovery. */
export type IrrResultStatus = "no-root" | "unique-root" | "multiple-roots" | "non-converged";

/**
 * Immutable IRR/XIRR scan result. "no-root" means no candidate was found in the
 * configured interval; it does not prove that no root exists outside the interval
 * or that an even-multiplicity root was not missed between scan points.
 */
export interface IrrResult {
  /** Candidate discovery status; no arbitrary root is selected. */
  readonly status: IrrResultStatus;
  /** All candidates discovered in the configured interval. */
  readonly roots: readonly IrrRootCandidate[];
  /** Effective search controls used for this result. */
  readonly search: Readonly<{
    minRate: QuantiFiDecimalInstance;
    maxRate: QuantiFiDecimalInstance;
    scanIntervals: number;
    tolerance: QuantiFiDecimalInstance;
    maxIterations: number;
  }>;
}

/** Payment timing for annuity calculations. */
export type AnnuityTiming = "ordinary" | "due";
