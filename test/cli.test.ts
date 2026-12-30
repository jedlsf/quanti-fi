import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";

import { createProgram, runProgram } from "../src/cli.js";
import { getCliCatalog } from "../src/cli-core/catalog.js";
import { hydrateInput } from "../src/cli-core/arguments.js";

type WriteChunk = string | Uint8Array;

let temporaryDirectory: string;

async function run(...args: string[]): Promise<{
  exitCode: number;
  stdout: string;
  stderr: string;
}> {
  let stdout = "";
  let stderr = "";
  process.exitCode = undefined;

  const stdoutSpy = vi.spyOn(process.stdout, "write").mockImplementation(
    ((chunk: WriteChunk) => {
      stdout += typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8");
      return true;
    }) as typeof process.stdout.write,
  );
  const stderrSpy = vi.spyOn(process.stderr, "write").mockImplementation(
    ((chunk: WriteChunk) => {
      stderr += typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8");
      return true;
    }) as typeof process.stderr.write,
  );

  try {
    const exitCode = await runProgram(
      createProgram("test"),
      ["node", "quantifi", ...args],
    );
    return { exitCode, stdout, stderr };
  } finally {
    stdoutSpy.mockRestore();
    stderrSpy.mockRestore();
    process.exitCode = undefined;
  }
}

beforeEach(async () => {
  temporaryDirectory = await mkdtemp(join(tmpdir(), "quantifi-cli-"));
});

afterEach(async () => {
  await rm(temporaryDirectory, { recursive: true, force: true });
});

describe("QuantiFi CLI catalog", () => {
  it("discovers the public financial and mathematical namespaces from QuantiFi", () => {
    const catalog = getCliCatalog();
    const names = catalog.map((item) => item.commandName);

    expect(names).toContain("basic-finance");
    expect(names).toContain("time-value-of-money");
    expect(names).toContain("risk-management");
    expect(names).toContain("arithmetic");
    expect(names).toContain("linear-algebra");
    expect(names).toContain("trigonometry");
    expect(names).toContain("catalog");

    const formulaCatalog = catalog.find((item) => item.commandName === "catalog");
    expect(formulaCatalog?.operations).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "getFormulaCatalog" }),
      expect.objectContaining({ name: "getFormulaDescriptor" }),
      expect.objectContaining({ name: "searchFormulaCatalog" }),
      expect.objectContaining({ name: "listFormulaDomains" }),
      expect.objectContaining({ name: "getFormulaCatalogStats" }),
    ]));

    expect(catalog.find((item) => item.commandName === "basic-finance")?.operations)
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ name: "ratio" }),
        expect.objectContaining({ name: "cagr" }),
      ]));
  });
});

describe("QuantiFi CLI calculation commands", () => {
  it("exposes the machine-readable formula catalogue through the public façade", async () => {
    const result = await run(
      "catalog",
      "get-formula-descriptor",
      "--formula-id",
      "BF.CAGR",
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual(expect.objectContaining({
      id: "BF.CAGR",
      domainId: "basic-finance",
    }));
  });

  it("invokes a public façade method using dynamically generated parameter flags", async () => {
    const result = await run(
      "basic-finance",
      "ratio",
      "--numerator",
      "12",
      "--denominator",
      "4",
    );

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("basic-finance.ratio");
    expect(result.stdout).toContain("3");
  });

  it("returns the original Decimal result as JSON without a CLI wrapper", async () => {
    const result = await run(
      "basic-finance",
      "ratio",
      "--numerator",
      "12",
      "--denominator",
      "4",
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("3");
  });

  it("accepts named parameters as JSON", async () => {
    const result = await run(
      "basic-finance",
      "ratio",
      "--params-json",
      '{"numerator":"12","denominator":"4"}',
      "--format",
      "json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("3");
  });

  it("accepts positional arguments as JSON", async () => {
    const result = await run(
      "basic-finance",
      "ratio",
      "--args-json",
      '["12","4"]',
      "--format",
      "json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("3");
  });

  it("supports the generic run command with JSON arguments", async () => {
    const result = await run(
      "run",
      "arithmetic",
      "square-root",
      "--args-json",
      '["81"]',
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("9");
  });

  it("writes formatted output to stderr and raw JSON to stdout in both mode", async () => {
    const result = await run(
      "arithmetic",
      "square-root",
      "--value",
      "25",
      "--format",
      "both",
      "--no-color",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("5");
    expect(result.stderr).toContain("arithmetic.squareRoot");
    expect(result.stderr).toContain("5");
  });

  it("constructs MajikMoney values for currency-bearing public methods", async () => {
    const result = await run(
      "basic-finance",
      "percentage-of",
      "--base",
      '{"$money":{"amount":"1000.00","currency":"PHP"}}',
      "--rate",
      '"0.05"',
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBeDefined();
  });

  it("supports repeated --param name=value entries", async () => {
    const result = await run(
      "basic-finance",
      "ratio",
      "--param",
      "numerator=12",
      "--param",
      "denominator=4",
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("3");
  });

  it("supports bigint-only calculations through the explicit JSON marker", async () => {
    const result = await run(
      "number-theory",
      "greatest-common-divisor",
      "--left",
      '{"$bigint":"84"}',
      "--right",
      '{"$bigint":"30"}',
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("6");
  });

  it("supports instance methods through a declared static factory receiver", async () => {
    const receiver = JSON.stringify({
      $factory: "create",
      args: [{
        points: [{ x: "0", y: "0" }, { x: "10", y: "10" }],
        interpolation: "linear",
      }],
    });
    const result = await run(
      "curves",
      "value-at",
      "--receiver-json",
      receiver,
      "--x",
      "5",
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("5");
  });

  it("loads a JSON input file", async () => {
    const inputFile = join(temporaryDirectory, "ratio.json");
    await writeFile(inputFile, JSON.stringify({
      numerator: "100",
      denominator: "25",
    }), "utf8");

    const result = await run(
      "basic-finance",
      "ratio",
      "--input-file",
      inputFile,
      "--json",
    );

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toBe("4");
  });

  it("uses the package calculation's validation errors and non-zero exit code", async () => {
    const result = await run(
      "basic-finance",
      "ratio",
      "--numerator",
      "10",
      "--json",
    );

    expect(result.exitCode).toBe(1);
    expect(JSON.parse(result.stdout)).toEqual(expect.objectContaining({
      error: expect.objectContaining({
        message: expect.stringContaining("Missing required parameter"),
      }),
    }));
  });
});

describe("QuantiFi CLI discovery and runtime values", () => {
  it("lists namespaces in JSON form", async () => {
    const result = await run("domains", "--json");
    const domains = JSON.parse(result.stdout) as Array<{ command: string }>;

    expect(result.exitCode).toBe(0);
    expect(domains.some((item) => item.command === "basic-finance")).toBe(true);
  });

  it("describes an operation signature", async () => {
    const result = await run("describe", "basic-finance", "ratio", "--json");
    const description = JSON.parse(result.stdout) as { signature: string };

    expect(result.exitCode).toBe(0);
    expect(description.signature).toContain("numerator");
    expect(description.signature).toContain("denominator");
  });

  it("hydrates bigint marker values", () => {
    expect(hydrateInput({ $bigint: "12345678901234567890" })).toBe(12345678901234567890n);
  });

  it("hydrates the tagged MajikMoney value used by currency-bearing APIs", () => {
    const value = hydrateInput({
      $money: {
        amount: "1000.25",
        currency: "PHP",
      },
    });

    expect(value).toBeInstanceOf(MajikMoney);
    expect((value as MajikMoney).currency.code).toBe("PHP");
    expect((value as MajikMoney).toMajorDecimal().toString()).toBe("1000.25");
  });

  it("shows the Commander help screen without exiting the test process", async () => {
    const result = await run("--help");

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("QuantiFi CLI");
    expect(result.stdout).toContain("domains");
    expect(result.stdout).toContain("basic-finance");
  });
});
