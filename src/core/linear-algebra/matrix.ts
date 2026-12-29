import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import {
  assertArrayLength,
  MAX_COLLECTION_LENGTH,
  MAX_MATRIX_DIMENSION,
  MAX_MATRIX_ELEMENTS,
} from "../validation/resource-limits.js";

/** Rectangular matrix input; values are normalized to QuantiFi Decimal. */
export type MatrixInput = readonly (readonly DecimalInput[])[];

/** Validates and normalizes a non-empty rectangular matrix. */
export function matrixFrom(input: MatrixInput): QuantiFiDecimalInstance[][] {
  assertArrayLength(input, "matrix rows", MAX_MATRIX_DIMENSION);
  if (input.length === 0) throw new QuantiFiError("INVALID_MATRIX", "Matrix must have at least one row and one column.");
  assertArrayLength(input[0], "matrix columns", MAX_MATRIX_DIMENSION);
  if (input[0].length === 0) throw new QuantiFiError("INVALID_MATRIX", "Matrix must have at least one row and one column.");
  const columns = input[0].length;
  if (input.length * columns > MAX_MATRIX_ELEMENTS) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Matrix exceeds the supported element count.", {
    maximumElements: MAX_MATRIX_ELEMENTS,
  });
  for (const row of input) {
    assertArrayLength(row, "matrix row", MAX_MATRIX_DIMENSION);
    if (row.length !== columns) throw new QuantiFiError("INVALID_MATRIX", "Matrix rows must have equal lengths.");
  }
  return input.map((row) => row.map(toDecimal));
}

/** Creates an identity matrix of a specified positive size. */
export function identityMatrix(size: number): QuantiFiDecimalInstance[][] {
  if (!Number.isSafeInteger(size) || size <= 0) throw new QuantiFiError("INVALID_MATRIX", "Identity matrix size must be a positive safe integer.");
  if (size > MAX_MATRIX_DIMENSION) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Identity matrix dimension exceeds the supported limit.", {
    maximum: MAX_MATRIX_DIMENSION, actual: size,
  });
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => new QuantiFiDecimal(row === column ? 1 : 0)));
}

/** Returns the transpose of a rectangular matrix. */
export function transposeMatrix(input: MatrixInput): QuantiFiDecimalInstance[][] {
  const matrix = matrixFrom(input);
  return matrix[0].map((_, column) => matrix.map((row) => row[column]));
}

/** Multiplies two matrices when their inner dimensions match. */
export function multiplyMatrices(leftInput: MatrixInput, rightInput: MatrixInput): QuantiFiDecimalInstance[][] {
  const left = matrixFrom(leftInput);
  const right = matrixFrom(rightInput);
  if (left[0].length !== right.length) throw new QuantiFiError("INVALID_MATRIX", "Matrix dimensions are incompatible for multiplication.");
  return left.map((row) => right[0].map((_, column) =>
    row.reduce((sum, value, index) => sum.add(value.mul(right[index][column])), new QuantiFiDecimal(0))));
}

/** Computes a square matrix determinant using partial-pivot Gaussian elimination. */
export function determinant(input: MatrixInput): QuantiFiDecimalInstance {
  const matrix = matrixFrom(input);
  const size = matrix.length;
  if (matrix.some((row) => row.length !== size)) throw new QuantiFiError("INVALID_MATRIX", "Determinant requires a square matrix.");
  let sign = 1;
  let result = new QuantiFiDecimal(1);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (matrix[row][column].abs().gt(matrix[pivot][column].abs())) pivot = row;
    }
    if (matrix[pivot][column].isZero()) return new QuantiFiDecimal(0);
    if (pivot !== column) {
      [matrix[pivot], matrix[column]] = [matrix[column], matrix[pivot]];
      sign *= -1;
    }
    const pivotValue = matrix[column][column];
    result = result.mul(pivotValue);
    for (let row = column + 1; row < size; row += 1) {
      const factor = matrix[row][column].div(pivotValue);
      for (let col = column + 1; col < size; col += 1) {
        matrix[row][col] = matrix[row][col].minus(factor.mul(matrix[column][col]));
      }
    }
  }
  return sign < 0 ? result.neg() : result;
}

/** Computes a square matrix inverse using Gauss-Jordan elimination with partial pivoting. */
export function inverseMatrix(input: MatrixInput): QuantiFiDecimalInstance[][] {
  const matrix = matrixFrom(input);
  const size = matrix.length;
  if (matrix.some((row) => row.length !== size)) throw new QuantiFiError("INVALID_MATRIX", "Matrix inverse requires a square matrix.");
  const identity = identityMatrix(size);
  const augmented = matrix.map((row, index) => [...row, ...identity[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (augmented[row][column].abs().gt(augmented[pivot][column].abs())) pivot = row;
    }
    if (augmented[pivot][column].isZero()) throw new QuantiFiError("SINGULAR_MATRIX", "Matrix is singular and cannot be inverted.");
    [augmented[pivot], augmented[column]] = [augmented[column], augmented[pivot]];
    const divisor = augmented[column][column];
    augmented[column] = augmented[column].map((value) => value.div(divisor));
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = augmented[row][column];
      augmented[row] = augmented[row].map((value, index) => value.minus(factor.mul(augmented[column][index])));
    }
  }
  return augmented.map((row) => row.slice(size));
}

/**
 * Solves A × x = b using partial-pivot Gaussian elimination and back-substitution.
 * Unlike multiplying by a separately rounded inverse, this works directly with the
 * right-hand side and avoids unnecessary intermediate divisions and precision loss.
 * @param matrix Square coefficient matrix.
 * @param vector Right-hand-side vector.
 * @returns Solution vector in the same row order as the input system.
 * @throws QuantiFiError When dimensions are invalid or the matrix is singular.
 */
export function solveLinearSystem(matrix: MatrixInput, vector: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
  const coefficients = matrixFrom(matrix);
  const size = coefficients.length;
  assertArrayLength(vector, "linear system vector", MAX_MATRIX_DIMENSION);
  if (coefficients.some((row) => row.length !== size) || vector.length !== size) {
    throw new QuantiFiError("INVALID_MATRIX", "Linear system requires a square matrix and a matching vector.");
  }

  const rightHandSide = vector.map(toDecimal);

  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (coefficients[row][column].abs().gt(coefficients[pivot][column].abs())) {
        pivot = row;
      }
    }

    if (coefficients[pivot][column].isZero()) {
      throw new QuantiFiError("SINGULAR_MATRIX", "Linear system has no unique solution.");
    }

    if (pivot !== column) {
      [coefficients[pivot], coefficients[column]] = [coefficients[column], coefficients[pivot]];
      [rightHandSide[pivot], rightHandSide[column]] = [rightHandSide[column], rightHandSide[pivot]];
    }

    const pivotValue = coefficients[column][column];
    for (let row = column + 1; row < size; row += 1) {
      const factor = coefficients[row][column].div(pivotValue);
      coefficients[row][column] = new QuantiFiDecimal(0);
      for (let nextColumn = column + 1; nextColumn < size; nextColumn += 1) {
        coefficients[row][nextColumn] = coefficients[row][nextColumn]
          .minus(factor.mul(coefficients[column][nextColumn]));
      }
      rightHandSide[row] = rightHandSide[row].minus(factor.mul(rightHandSide[column]));
    }
  }

  const solution: QuantiFiDecimalInstance[] = Array.from(
    { length: size },
    () => new QuantiFiDecimal(0),
  );

  for (let row = size - 1; row >= 0; row -= 1) {
    let residual = rightHandSide[row];
    for (let column = row + 1; column < size; column += 1) {
      residual = residual.minus(coefficients[row][column].mul(solution[column]));
    }

    const diagonal = coefficients[row][row];
    if (diagonal.isZero()) {
      throw new QuantiFiError("SINGULAR_MATRIX", "Linear system has no unique solution.");
    }
    solution[row] = residual.div(diagonal);
  }

  return solution;
}


function vectorValues(input: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
  assertArrayLength(input, "vector", MAX_COLLECTION_LENGTH);
  if (input.length === 0) throw new QuantiFiError("INVALID_ARGUMENT", "Vector must contain at least one value.");
  return input.map(toDecimal);
}

/** Adds two vectors of equal, non-zero length. */
export function addVectors(left: readonly DecimalInput[], right: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
  const a = vectorValues(left);
  const b = vectorValues(right);
  if (a.length !== b.length) throw new QuantiFiError("INVALID_MATRIX", "Vector dimensions must match.");
  return a.map((value, index) => value.add(b[index]));
}

/** Subtracts two vectors of equal, non-zero length. */
export function subtractVectors(left: readonly DecimalInput[], right: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
  const a = vectorValues(left);
  const b = vectorValues(right);
  if (a.length !== b.length) throw new QuantiFiError("INVALID_MATRIX", "Vector dimensions must match.");
  return a.map((value, index) => value.minus(b[index]));
}

/** Multiplies every vector element by a Decimal scalar. */
export function scaleVector(vector: readonly DecimalInput[], scalar: DecimalInput): QuantiFiDecimalInstance[] {
  const factor = toDecimal(scalar);
  return vectorValues(vector).map((value) => value.mul(factor));
}

/** Computes the Euclidean inner product of two equal-length vectors. */
export function dotProduct(left: readonly DecimalInput[], right: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const a = vectorValues(left);
  const b = vectorValues(right);
  if (a.length !== b.length) throw new QuantiFiError("INVALID_MATRIX", "Vector dimensions must match.");
  return a.reduce((total, value, index) => total.add(value.mul(b[index])), new QuantiFiDecimal(0));
}

/** Computes the L1, L2, or infinity norm of a non-empty vector. */
export function vectorNorm(vector: readonly DecimalInput[], order: 1 | 2 | "infinity" = 2): QuantiFiDecimalInstance {
  const values = vectorValues(vector);
  if (order === 1) return values.reduce((total, value) => total.add(value.abs()), new QuantiFiDecimal(0));
  if (order === "infinity") {
    return values.reduce((maximum, value) => value.abs().gt(maximum) ? value.abs() : maximum, new QuantiFiDecimal(0));
  }
  return values.reduce((total, value) => total.add(value.pow(2)), new QuantiFiDecimal(0)).sqrt();
}

/** Adds two matrices with identical rectangular dimensions. */
export function addMatrices(leftInput: MatrixInput, rightInput: MatrixInput): QuantiFiDecimalInstance[][] {
  const left = matrixFrom(leftInput);
  const right = matrixFrom(rightInput);
  if (left.length !== right.length || left[0].length !== right[0].length) throw new QuantiFiError("INVALID_MATRIX", "Matrix dimensions must match for addition.");
  return left.map((row, index) => row.map((value, column) => value.add(right[index][column])));
}

/** Subtracts two matrices with identical rectangular dimensions. */
export function subtractMatrices(leftInput: MatrixInput, rightInput: MatrixInput): QuantiFiDecimalInstance[][] {
  const left = matrixFrom(leftInput);
  const right = matrixFrom(rightInput);
  if (left.length !== right.length || left[0].length !== right[0].length) throw new QuantiFiError("INVALID_MATRIX", "Matrix dimensions must match for subtraction.");
  return left.map((row, index) => row.map((value, column) => value.minus(right[index][column])));
}

/** Multiplies every matrix entry by a Decimal scalar. */
export function scaleMatrix(input: MatrixInput, scalar: DecimalInput): QuantiFiDecimalInstance[][] {
  const matrix = matrixFrom(input);
  const factor = toDecimal(scalar);
  return matrix.map((row) => row.map((value) => value.mul(factor)));
}

/** Computes the trace of a square matrix. */
export function trace(input: MatrixInput): QuantiFiDecimalInstance {
  const matrix = matrixFrom(input);
  if (matrix.some((row) => row.length !== matrix.length)) throw new QuantiFiError("INVALID_MATRIX", "Trace requires a square matrix.");
  return matrix.reduce((total, row, index) => total.add(row[index]), new QuantiFiDecimal(0));
}

/**
 * Estimates matrix rank with partial pivoting and a scale-relative tolerance.
 * The tolerance is relative to the largest absolute matrix entry.
 */
export function matrixRank(input: MatrixInput, tolerance: DecimalInput = "1e-20"): number {
  const matrix = matrixFrom(input);
  const relativeTolerance = toDecimal(tolerance);
  if (!relativeTolerance.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Rank tolerance must be positive.");
  const scale = matrix.reduce((maximum, row) => row.reduce((rowMaximum, value) => value.abs().gt(rowMaximum) ? value.abs() : rowMaximum, maximum), new QuantiFiDecimal(0));
  if (scale.isZero()) return 0;
  const threshold = scale.mul(relativeTolerance);
  const rows = matrix.length;
  const columns = matrix[0].length;
  let rank = 0;
  for (let column = 0; column < columns && rank < rows; column += 1) {
    let pivot = rank;
    for (let row = rank + 1; row < rows; row += 1) {
      if (matrix[row][column].abs().gt(matrix[pivot][column].abs())) pivot = row;
    }
    if (matrix[pivot][column].abs().lte(threshold)) continue;
    [matrix[pivot], matrix[rank]] = [matrix[rank], matrix[pivot]];
    const pivotValue = matrix[rank][column];
    for (let row = rank + 1; row < rows; row += 1) {
      const factor = matrix[row][column].div(pivotValue);
      for (let next = column; next < columns; next += 1) {
        matrix[row][next] = matrix[row][next].minus(factor.mul(matrix[rank][next]));
      }
    }
    rank += 1;
  }
  return rank;
}

/**
 * Computes the lower-triangular Cholesky factor for a symmetric positive-definite matrix.
 * Tolerance is relative to the largest absolute matrix entry; semidefinite matrices are rejected.
 */
export function choleskyDecomposition(input: MatrixInput, tolerance: DecimalInput = "1e-20"): QuantiFiDecimalInstance[][] {
  const matrix = matrixFrom(input);
  const size = matrix.length;
  if (matrix.some((row) => row.length !== size)) throw new QuantiFiError("INVALID_MATRIX", "Cholesky decomposition requires a square matrix.");
  const relativeTolerance = toDecimal(tolerance);
  if (!relativeTolerance.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Cholesky tolerance must be positive.");
  const scale = matrix.reduce((maximum, row) => row.reduce((rowMaximum, value) => value.abs().gt(rowMaximum) ? value.abs() : rowMaximum, maximum), new QuantiFiDecimal(0));
  if (scale.isZero()) throw new QuantiFiError("NOT_POSITIVE_DEFINITE", "Zero matrix is not positive definite.");
  const threshold = scale.mul(relativeTolerance);
  for (let row = 0; row < size; row += 1) {
    for (let column = row + 1; column < size; column += 1) {
      if (matrix[row][column].minus(matrix[column][row]).abs().gt(threshold)) {
        throw new QuantiFiError("INVALID_MATRIX", "Cholesky decomposition requires a symmetric matrix.", { row, column });
      }
    }
  }
  const lower = Array.from({ length: size }, () => Array.from({ length: size }, () => new QuantiFiDecimal(0)));
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column <= row; column += 1) {
      let residual = matrix[row][column];
      for (let k = 0; k < column; k += 1) residual = residual.minus(lower[row][k].mul(lower[column][k]));
      if (row === column) {
        if (residual.lte(threshold)) throw new QuantiFiError("NOT_POSITIVE_DEFINITE", "Matrix must be positive definite.", { pivot: row, residual: residual.toString() });
        lower[row][column] = residual.sqrt();
      } else {
        lower[row][column] = residual.div(lower[column][column]);
      }
    }
  }
  return lower;
}
