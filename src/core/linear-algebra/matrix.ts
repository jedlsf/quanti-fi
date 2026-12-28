import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Rectangular matrix input; values are normalized to QuantiFi Decimal. */
export type MatrixInput = readonly (readonly DecimalInput[])[];

/** Validates and normalizes a non-empty rectangular matrix. */
export function matrixFrom(input: MatrixInput): QuantiFiDecimalInstance[][] {
  if (input.length === 0 || input[0].length === 0) throw new QuantiFiError("INVALID_MATRIX", "Matrix must have at least one row and one column.");
  const columns = input[0].length;
  if (input.some((row) => row.length !== columns)) throw new QuantiFiError("INVALID_MATRIX", "Matrix rows must have equal lengths.");
  return input.map((row) => row.map(toDecimal));
}

/** Creates an identity matrix of a specified positive size. */
export function identityMatrix(size: number): QuantiFiDecimalInstance[][] {
  if (!Number.isSafeInteger(size) || size <= 0) throw new QuantiFiError("INVALID_MATRIX", "Identity matrix size must be a positive safe integer.");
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

/** Solves A × x = b using the matrix inverse and exact Decimal intermediates. */
export function solveLinearSystem(matrix: MatrixInput, vector: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
  const normalized = matrixFrom(matrix);
  if (normalized.length !== normalized[0].length || vector.length !== normalized.length) {
    throw new QuantiFiError("INVALID_MATRIX", "Linear system requires a square matrix and a matching vector.");
  }
  const inverse = inverseMatrix(matrix);
  return inverse.map((row) => row.reduce((sum, value, index) => sum.add(value.mul(toDecimal(vector[index]))), new QuantiFiDecimal(0)));
}
