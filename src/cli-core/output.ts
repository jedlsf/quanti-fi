/**
 * Human-readable and machine-readable QuantiFi output formatting.
 */

import type { CliOutputFormat } from "./types.js";

type OutputStream = "stdout" | "stderr";

const ANSI = {
  reset: "\u001b[0m",
  bold: "\u001b[1m",
  dim: "\u001b[2m",
  cyan: "\u001b[36m",
  green: "\u001b[32m",
  yellow: "\u001b[33m",
  red: "\u001b[31m",
};

function write(stream: OutputStream, line: string): void {
  const target = stream === "stderr" ? process.stderr : process.stdout;
  target.write(line + "\n");
}

function paint(value: string, color: string, enabled: boolean): string {
  return enabled ? `${color}${value}${ANSI.reset}` : value;
}

function humanize(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (value) => value.toUpperCase());
}

function scalar(value: unknown, color: boolean): string {
  if (value === null) return paint("null", ANSI.dim, color);
  if (typeof value === "string") return paint(value, ANSI.yellow, color);
  if (typeof value === "boolean") {
    return paint(String(value), value ? ANSI.green : ANSI.red, color);
  }
  if (typeof value === "number") {
    return paint(String(value), value < 0 ? ANSI.red : ANSI.cyan, color);
  }
  if (typeof value === "bigint") return value.toString();

  if (value instanceof Date) return value.toISOString();

  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    const toMajorDecimal = record.toMajorDecimal;
    const currency = record.currency;
    if (typeof toMajorDecimal === "function" && typeof currency === "object" && currency !== null) {
      const code = (currency as Record<string, unknown>).code;
      const amount = Reflect.apply(toMajorDecimal, value, []) as { toString?: () => string };
      if (typeof amount?.toString === "function") {
        return paint(`${amount.toString()} ${String(code ?? "")}`.trim(), ANSI.green, color);
      }
    }

    const constructorName = (value as { constructor?: { name?: string } }).constructor?.name ?? "";
    if (/decimal/i.test(constructorName) && typeof record.toString === "function") {
      return paint(String(value), ANSI.cyan, color);
    }
  }

  return String(value);
}

function isScalar(value: unknown): boolean {
  if (
    value === null ||
    value === undefined ||
    typeof value !== "object" ||
    value instanceof Date
  ) {
    return true;
  }

  const record = value as Record<string, unknown>;
  if (typeof record.toMajorDecimal === "function") return true;

  const constructorName =
    (value as { constructor?: { name?: string } }).constructor?.name ?? "";
  return /decimal/i.test(constructorName) && typeof record.toString === "function";
}

function table(
  rows: Record<string, unknown>[],
  color: boolean,
): string[] {
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  if (columns.length === 0 || columns.length > 8) return [];

  const values = rows.map((row) =>
    columns.map((column) => {
      const value = row[column];
      return isScalar(value) ? scalar(value, false) : JSON.stringify(value);
    }),
  );
  const widths = columns.map((column, index) =>
    Math.min(
      36,
      Math.max(column.length, ...values.map((row) => row[index]?.length ?? 0)),
    ),
  );
  const draw = (cells: string[]) =>
    "  " + cells.map((cell, index) =>
      cell.slice(0, widths[index] ?? 36).padEnd(widths[index] ?? 36),
    ).join("  ").trimEnd();

  return [
    paint(draw(columns), ANSI.bold, color),
    paint(draw(widths.map((width) => "─".repeat(width))), ANSI.dim, color),
    ...values.map(draw),
  ];
}

function renderValue(
  value: unknown,
  stream: OutputStream,
  color: boolean,
  depth = 0,
  label?: string,
): void {
  const indent = "  ".repeat(depth);
  const prefix = label ? `${indent}${humanize(label).padEnd(22)} ` : indent;

  if (value === undefined) {
    write(stream, prefix + paint("undefined", ANSI.dim, color));
    return;
  }

  if (isScalar(value) || typeof value === "bigint") {
    write(stream, prefix + scalar(value, color));
    return;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      write(stream, prefix + "[]");
      return;
    }

    if (
      depth < 3 &&
      value.every((item) =>
        typeof item === "object" && item !== null && !Array.isArray(item),
      )
    ) {
      const rows = value.slice(0, 30) as Record<string, unknown>[];
      const lines = table(rows, color);
      if (lines.length > 0) {
        if (label) write(stream, indent + humanize(label));
        for (const line of lines) write(stream, line);
        if (value.length > rows.length) {
          write(stream, `  … ${value.length - rows.length} more rows`);
        }
        return;
      }
    }

    if (depth >= 3) {
      write(stream, prefix + `[${value.length} items]`);
      return;
    }

    if (value.every(isScalar)) {
      write(stream, prefix + "[" + value.map((item) => scalar(item, color)).join(", ") + "]");
      return;
    }

    if (label) write(stream, indent + humanize(label));
    value.slice(0, 30).forEach((item, index) =>
      renderValue(item, stream, color, depth + 1, String(index)),
    );
    if (value.length > 30) write(stream, `${indent}  … ${value.length - 30} more items`);
    return;
  }

  const record = value as Record<string, unknown>;
  if (typeof record.toMajorDecimal === "function") {
    write(stream, prefix + scalar(value, color));
    return;
  }

  const entries = Object.entries(record);
  if (entries.length === 0) {
    write(stream, prefix + "{}");
    return;
  }

  if (label) write(stream, indent + humanize(label));
  for (const [key, item] of entries.slice(0, 50)) {
    renderValue(item, stream, color, depth + 1, key);
  }
  if (entries.length > 50) write(stream, `${indent}  … ${entries.length - 50} more fields`);
}

/** Serialize the returned value without adding a CLI success envelope. */
export function serializeRawResult(value: unknown, compact = false): string {
  const ancestors: object[] = [];
  const serialized = JSON.stringify(
    value,
    function replacer(this: unknown, _key: string, item: unknown): unknown {
      while (
        ancestors.length > 0 &&
        ancestors[ancestors.length - 1] !== this
      ) {
        ancestors.pop();
      }

      if (typeof item === "bigint") return item.toString();
      if (item instanceof Map) return Object.fromEntries(item.entries());
      if (item instanceof Set) return [...item.values()];
      if (item instanceof Uint8Array) return Array.from(item);

      if (typeof item === "object" && item !== null) {
        if (ancestors.includes(item)) return "[Circular]";
        ancestors.push(item);
      }
      return item;
    },
    compact ? 0 : 2,
  );

  return serialized === undefined ? "null" : serialized;
}

/** Print a successful calculation in a compact, terminal-friendly layout. */
export function printHumanResult(
  operationPath: string,
  value: unknown,
  stream: OutputStream = "stdout",
  color = Boolean((stream === "stderr" ? process.stderr : process.stdout).isTTY) &&
    process.env.NO_COLOR === undefined,
): void {
  write(stream, paint(`◆ ${operationPath}`, ANSI.bold + ANSI.cyan, color));
  renderValue(value, stream, color, 0, "result");
}

/** Emit the original return value as JSON on stdout, without a CLI wrapper. */
export function printJsonResult(value: unknown, compact = false): void {
  process.stdout.write(serializeRawResult(value, compact) + "\n");
}

/** Print human and raw JSON channels according to the selected output format. */
export function printResult(
  operationPath: string,
  value: unknown,
  format: CliOutputFormat,
  color: boolean,
  compact: boolean,
): void {
  if (format === "json") {
    printJsonResult(value, compact);
    return;
  }

  const humanStream: OutputStream = format === "both" ? "stderr" : "stdout";
  const isTerminal = humanStream === "stderr"
    ? Boolean(process.stderr.isTTY)
    : Boolean(process.stdout.isTTY);
  const useColor = color && isTerminal && process.env.NO_COLOR === undefined;

  if (format === "both") {
    printHumanResult(operationPath, value, humanStream, useColor);
    printJsonResult(value, compact);
    return;
  }

  printHumanResult(operationPath, value, humanStream, useColor);
}

/** Print an operation failure without fabricating a successful result. */
export function printFailure(error: unknown, format: CliOutputFormat): void {
  const message = error instanceof Error ? error.message : String(error);
  const errorRecord: Record<string, unknown> = {
    name: error instanceof Error ? error.name : "Error",
    message,
  };
  if (typeof error === "object" && error !== null && "code" in error) {
    errorRecord.code = (error as { code?: unknown }).code;
  }

  if (format === "json" || format === "both") {
    process.stdout.write(serializeRawResult({ error: errorRecord }) + "\n");
    if (format === "both") {
      process.stderr.write(`✘ ${message}\n`);
    }
    return;
  }

  process.stderr.write(`✘ ${message}\n`);
}
