import { describe, expect, it } from "vitest";
import {
  parseFormulaIds,
  parseMarkdownTableCells,
  parseFormulaRows,
  parsePublicApiReferences,
  generateFormulaCatalog,
} from "../../scripts/generate-formula-catalog.mjs";

describe("formula catalogue source parser", () => {
  it("preserves escaped pipe characters inside Markdown table cells", () => {
    expect(parseMarkdownTableCells("| ID | description |")).toEqual(["ID", "description"]);
    expect(parseMarkdownTableCells("| X.Y | value A \\| value B |")).toEqual(["X.Y", "value A | value B"]);
  });

  it("expands a single prefix across abbreviated formula ID groups", () => {
    expect(parseFormulaIds("TRIG.SIN / COS / TAN")).toEqual([
      "TRIG.SIN", "TRIG.COS", "TRIG.TAN",
    ]);
    expect(parseFormulaIds("GEOM.CIRCLE.AREA / CIRCUMFERENCE")).toEqual([
      "GEOM.CIRCLE.AREA", "GEOM.CIRCLE.CIRCUMFERENCE",
    ]);
  });

  it("preserves fully qualified IDs in grouped rows", () => {
    expect(parseFormulaIds("LA.MATRIX.ADD / LA.MATRIX.SUBTRACT / LA.MATRIX.SCALE")).toEqual([
      "LA.MATRIX.ADD", "LA.MATRIX.SUBTRACT", "LA.MATRIX.SCALE",
    ]);
  });

  it("extracts multiple API methods from documented code spans", () => {
    expect(parsePublicApiReferences("`Curve.create` / `Curve.valueAt`")).toEqual([
      "Curve.create", "Curve.valueAt",
    ]);
    expect(parsePublicApiReferences("`floorValue`, `ceilingValue`, `truncateValue`")).toEqual([
      "floorValue", "ceilingValue", "truncateValue",
    ]);
  });

  it("parses formula rows and retains domain heading, source IDs, status, and line", () => {
    const markdown = [
      "# Formula Catalogue",
      "### BasicFinance",
      "| Formula ID | Public API | Definition / convention | Sources |",
      "|---|---|---|---|",
      "| BF.CAGR | `BasicFinance.cagr` | Compound annual growth rate. | S01, S15 |",
      "",
      "## Phase 11",
      "| Formula ID | Domain | Public API | Formula / convention | Sources | Status |",
      "|---|---|---|---|---|---|",
      "| ACC.INVENTORY.FIFO | Accounting | `fifoInventoryCosting` | FIFO issue cost. | S52 | Implemented |",
    ].join("\n");

    expect(parseFormulaRows(markdown)).toEqual([
      {
        heading: "BasicFinance",
        formulaIds: ["BF.CAGR"],
        apiReferences: ["BasicFinance.cagr"],
        description: "Compound annual growth rate.",
        sourceIds: ["S01", "S15"],
        explicitStatus: "unknown",
        domainLabel: "",
        line: 5,
      },
      {
        heading: "Phase 11",
        formulaIds: ["ACC.INVENTORY.FIFO"],
        apiReferences: ["fifoInventoryCosting"],
        description: "FIFO issue cost.",
        sourceIds: ["S52"],
        explicitStatus: "implemented",
        domainLabel: "Accounting",
        line: 10,
      },
    ]);
  });
});

describe("formula catalogue generator integration", () => {
  it("uses the installed TypeScript compiler API to generate formula metadata", async () => {
    const result = await generateFormulaCatalog();

    expect(result.formulaCount).toBeGreaterThan(0);
    expect(result.operationCount).toBeGreaterThan(0);
    expect(result.changed).toBe(true);
  });
});
