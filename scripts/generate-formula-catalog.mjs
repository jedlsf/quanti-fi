import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as tsNamespace from "typescript";

const ts = tsNamespace.default && typeof tsNamespace.default === "object" && "sys" in tsNamespace.default
  ? tsNamespace.default
  : tsNamespace;

const SCRIPT_DIRECTORY = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIRECTORY, "..");
const PACKAGE_PATH = path.join(ROOT, "package.json");
const CATALOGUE_PATH = path.join(ROOT, "docs", "FORMULA_CATALOG.md");
const OUTPUT_PATH = path.join(ROOT, "src", "core", "catalog", "formula-catalog.generated.ts");
const MAX_TYPE_DEPTH = 5;
const MAX_OBJECT_PROPERTIES = 64;

const DOMAIN_NAMES = new Map([["basic-finance","Basic Finance"],["time-value","Time Value of Money"],["loans-credit","Loans and Credit"],["accounting","Accounting"],["business-finance","Business Finance"],["pricing","Pricing"],["cost-accounting","Cost Accounting"],["startup-finance","Startup Finance"],["saas-economics","SaaS Economics"],["corporate-finance","Corporate Finance"],["valuation","Valuation"],["investment","Investment"],["equity-markets","Equity Markets"],["fixed-income","Fixed Income"],["derivatives","Derivatives"],["portfolio-management","Portfolio Management"],["quantitative-analysis","Quantitative Analysis"],["risk-management","Risk Management"],["linear-algebra","Linear Algebra"],["number-theory","Number Theory"],["cash-flow","Cash Flow"]]);

const DOMAIN_BY_HEADING = new Map([
  ["BasicFinance", "basic-finance"],
  ["TimeValueOfMoney", "time-value"],
  ["LoansAndCredit", "loans-credit"],
  ["Accounting", "accounting"],
  ["BusinessFinance", "business-finance"],
  ["Pricing", "pricing"],
  ["CostAccounting", "cost-accounting"],
  ["StartupFinance", "startup-finance"],
  ["SaaSEconomics", "saas-economics"],
  ["CorporateFinance", "corporate-finance"],
  ["Investment", "investment"],
  ["EquityMarkets", "equity-markets"],
  ["Valuation", "valuation"],
  ["FixedIncome", "fixed-income"],
  ["Derivatives", "derivatives"],
  ["PortfolioManagement", "portfolio-management"],
  ["QuantitativeAnalysis", "quantitative-analysis"],
  ["RiskManagement", "risk-management"],
  ["Units and dimensional analysis", "units"],
  ["Calculus and numerical integration", "calculus"],
  ["Interpolation and curves", "interpolation"],
  ["Bounded scalar optimization", "optimization"],
  ["Descriptive statistics", "statistics"],
  ["Probability distributions", "probability"],
  ["Vector and matrix foundations", "linear-algebra"],
  ["Real arithmetic and elementary functions", "arithmetic"],
  ["Algebra and polynomials", "algebra"],
  ["Combinatorics", "combinatorics"],
  ["Number theory and discrete sequences", "number-theory"],
  ["Euclidean geometry", "geometry"],
  ["Trigonometry", "trigonometry"],
  ["General rates and compounding continuity", "rates"],
]);

const DOMAIN_LABELS = new Map([
  ["Basic Finance", "basic-finance"], ["BasicFinance", "basic-finance"],
  ["Time Value of Money", "time-value"], ["TimeValueOfMoney", "time-value"],
  ["Loans and Credit", "loans-credit"], ["LoansAndCredit", "loans-credit"],
  ["Accounting", "accounting"], ["Accounting mathematics", "accounting"],
  ["Business Finance", "business-finance"], ["BusinessFinance", "business-finance"],
  ["Pricing", "pricing"], ["Cost Accounting", "cost-accounting"], ["CostAccounting", "cost-accounting"],
  ["Startup Finance", "startup-finance"], ["StartupFinance", "startup-finance"],
  ["SaaS Economics", "saas-economics"], ["SaaSEconomics", "saas-economics"],
  ["Corporate Finance", "corporate-finance"], ["CorporateFinance", "corporate-finance"],
  ["Valuation", "valuation"], ["Investment", "investment"], ["Equity Markets", "equity-markets"],
  ["EquityMarkets", "equity-markets"], ["Fixed Income", "fixed-income"], ["FixedIncome", "fixed-income"],
  ["Derivatives", "derivatives"], ["Portfolio Management", "portfolio-management"],
  ["PortfolioManagement", "portfolio-management"], ["Quantitative Analysis", "quantitative-analysis"],
  ["QuantitativeAnalysis", "quantitative-analysis"], ["Risk Management", "risk-management"],
  ["RiskManagement", "risk-management"], ["Units", "units"], ["Calculus", "calculus"],
  ["Interpolation", "interpolation"], ["Curves", "curves"], ["Optimization", "optimization"],
  ["Statistics", "statistics"], ["Probability", "probability"], ["Linear Algebra", "linear-algebra"],
  ["LinearAlgebra", "linear-algebra"], ["Arithmetic", "arithmetic"], ["Algebra", "algebra"],
  ["Combinatorics", "combinatorics"], ["Number Theory", "number-theory"], ["Geometry", "geometry"],
  ["Trigonometry", "trigonometry"], ["Rates", "rates"], ["Tax", "tax"],
]);

const PREFIX_DOMAIN = new Map([
  ["BF", "basic-finance"], ["TVM", "time-value"], ["LC", "loans-credit"],
  ["ACC", "accounting"], ["CA", "cost-accounting"], ["PRICING", "pricing"],
  ["SAAS", "saas-economics"], ["STARTUP", "startup-finance"], ["CORP", "corporate-finance"],
  ["VAL", "valuation"], ["INV", "investment"], ["EQ", "equity-markets"],
  ["FI", "fixed-income"], ["DER", "derivatives"], ["PORT", "portfolio-management"],
  ["QUANT", "quantitative-analysis"], ["RISK", "risk-management"], ["UNIT", "units"],
  ["CALCULUS", "calculus"], ["INTERPOLATION", "interpolation"], ["CURVE", "curves"],
  ["OPTIMIZATION", "optimization"], ["STATS", "statistics"], ["PROB", "probability"],
  ["LA", "linear-algebra"], ["ARITH", "arithmetic"], ["ALG", "algebra"],
  ["COMB", "combinatorics"], ["NT", "number-theory"], ["GEOM", "geometry"],
  ["TRIG", "trigonometry"], ["RATE", "rates"],
]);

/** Splits a Markdown table row while preserving escaped pipe characters. */
export function parseMarkdownTableCells(line) {
  const value = String(line).trim();
  if (!value.startsWith("|")) return [];
  let source = value.slice(1);
  if (source.endsWith("|")) source = source.slice(0, -1);
  const cells = [];
  let cell = "";
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === "\\" && source[index + 1] === "|") {
      cell += "|";
      index += 1;
    } else if (character === "|") {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += character;
    }
  }
  cells.push(cell.trim());
  return cells;
}

/** Expands abbreviated formula IDs such as TRIG.SIN / COS / TAN. */
export function parseFormulaIds(value) {
  const ids = [];
  let prefix = "";
  for (const part of String(value).split("/")) {
    const trimmed = part.trim();
    const fullIds = [...trimmed.matchAll(/\b[A-Z][A-Z0-9]*(?:\.[A-Z0-9_-]+)+\b/g)].map((match) => match[0]);
    if (fullIds.length > 0) {
      for (const id of fullIds) {
        ids.push(id);
        prefix = id.split(".").slice(0, -1).join(".");
      }
      continue;
    }
    if (prefix && /^[A-Z][A-Z0-9_-]*$/.test(trimmed)) {
      ids.push(prefix + "." + trimmed);
    }
  }
  return [...new Set(ids)];
}

/** Extracts public API symbol references from Markdown code spans. */
export function parsePublicApiReferences(value) {
  const text = String(value ?? "");
  const spans = [...text.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
  const candidates = spans.length > 0 ? spans : [text];
  const references = [];
  for (const candidate of candidates) {
    for (const item of candidate.split(/\s*\/\s*|\s*,\s*/)) {
      const reference = item.trim().replace(/^\.+|\.+$/g, "");
      if (/^[A-Za-z_$][A-Za-z0-9_$]*(?:\.[A-Za-z_$][A-Za-z0-9_$]*)*$/.test(reference)) {
        references.push(reference);
      }
    }
  }
  return [...new Set(references)];
}

/** Reads formula rows from the human-maintained formula coverage catalogue. */
export function parseFormulaRows(markdown) {
  const result = [];
  const lines = String(markdown).split(/\r?\n/);
  let heading = "";
  let headers = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\s*#{1,6}\s+/.test(line)) {
      heading = line.replace(/^\s*#{1,6}\s+/, "").trim();
      headers = [];
      continue;
    }
    if (!line.trim().startsWith("|")) {
      headers = [];
      continue;
    }
    const cells = parseMarkdownTableCells(line);
    if (cells[0] === "Formula ID") {
      headers = cells;
      continue;
    }
    if (headers[0] !== "Formula ID") continue;
    const idCell = cells[headers.indexOf("Formula ID")] ?? "";
    const formulaIds = parseFormulaIds(idCell);
    if (formulaIds.length === 0) continue;
    const cellFor = (name) => {
      const column = headers.indexOf(name);
      return column < 0 ? "" : (cells[column] ?? "");
    };
    const statusCell = cellFor("Status").toLowerCase();
    let implementationStatus = "unknown";
    if (statusCell.includes("validated")) implementationStatus = "validated";
    else if (statusCell.includes("implemented")) implementationStatus = "implemented";
    else if (statusCell.includes("in progress")) implementationStatus = "in-progress";
    else if (statusCell.includes("planned")) implementationStatus = "planned";
    else if (statusCell.includes("deferred")) implementationStatus = "deferred";
    result.push({
      heading,
      formulaIds,
      apiReferences: parsePublicApiReferences(cellFor("Public API")),
      description: cellFor("Definition / convention") || cellFor("Formula / convention") || cellFor("Implemented coverage"),
      sourceIds: [...new Set((cellFor("Sources").match(/\bS\d+\b/g) ?? []))],
      explicitStatus: implementationStatus,
      domainLabel: cellFor("Domain"),
      line: index + 1,
    });
  }
  return result;
}

function domainForRow(row) {
  if (row.domainLabel) {
    const domainId = DOMAIN_LABELS.get(row.domainLabel.trim());
    if (domainId) return domainId;
  }
  const headingDomain = DOMAIN_BY_HEADING.get(row.heading);
  if (headingDomain && headingDomain !== "interpolation") return headingDomain;
  const prefix = row.formulaIds[0]?.split(".")[0] ?? "";
  const prefixDomain = PREFIX_DOMAIN.get(prefix);
  if (prefixDomain) return prefixDomain;
  if (headingDomain) return headingDomain;
  throw new Error("Unable to resolve formula domain for line " + row.line + " (" + row.heading + ").");
}

function titleFromIdentifier(value) {
  return String(value)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function hasModifier(node, kind) {
  if (!ts.canHaveModifiers(node)) return false;
  return (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === kind);
}

function readNodeDocumentation(node, checker) {
  const symbol = node.name ? checker.getSymbolAtLocation(node.name) : undefined;
  const symbolText = symbol ? ts.displayPartsToString(symbol.getDocumentationComment(checker)) : "";
  if (symbolText.trim()) return symbolText.trim();
  const comments = (node.jsDoc ?? []).map((doc) =>
    typeof doc.comment === "string" ? doc.comment : ts.displayPartsToString(doc.comment ?? [])
  );
  return comments.join("\n").trim();
}

function formulaIdsFromDocumentation(node, checker) {
  const text = readNodeDocumentation(node, checker);
  return [...new Set([...text.matchAll(/Formula ID:\s*([A-Z][A-Z0-9_.]+)/g)].map((match) => match[1]))];
}

function relativeSourcePath(fileName) {
  return path.relative(ROOT, fileName).split(path.sep).join("/");
}

function collectPublicApiSymbols(program, checker) {
  const symbols = [];
  for (const sourceFile of program.getSourceFiles()) {
    const sourcePath = relativeSourcePath(sourceFile.fileName);
    if (!sourcePath.startsWith("src/core/") || !sourcePath.endsWith(".ts") || sourcePath.endsWith("/index.ts")) continue;
    const folder = sourcePath.split("/")[2] ?? "";
    const add = (record) => symbols.push(record);

    const visit = (node) => {
      if (ts.isClassDeclaration(node) && node.name && hasModifier(node, ts.SyntaxKind.ExportKeyword)) {
        const className = node.name.text;
        for (const member of node.members) {
          if (!ts.isMethodDeclaration(member) || !member.name || !ts.isIdentifier(member.name)) continue;
          if (hasModifier(member, ts.SyntaxKind.PrivateKeyword) || hasModifier(member, ts.SyntaxKind.ProtectedKeyword)) continue;
          add({
            name: member.name.text,
            className,
            kind: hasModifier(member, ts.SyntaxKind.StaticKeyword) ? "static-method" : "instance-method",
            node: member,
            sourcePath,
            folder,
            formulaIds: formulaIdsFromDocumentation(member, checker),
            documentation: readNodeDocumentation(member, checker),
          });
        }
      }
      if (ts.isFunctionDeclaration(node) && node.name && hasModifier(node, ts.SyntaxKind.ExportKeyword)) {
        add({
          name: node.name.text,
          className: undefined,
          kind: "function",
          node,
          sourcePath,
          folder,
          formulaIds: formulaIdsFromDocumentation(node, checker),
          documentation: readNodeDocumentation(node, checker),
        });
      }
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
        const statement = node.parent?.parent;
        if (statement && ts.isVariableStatement(statement) && hasModifier(statement, ts.SyntaxKind.ExportKeyword)) {
          const initializer = node.initializer;
          if (initializer && (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer))) {
            add({
              name: node.name.text,
              className: undefined,
              kind: "function",
              node: initializer,
              sourcePath,
              folder,
              formulaIds: formulaIdsFromDocumentation(node, checker),
              documentation: readNodeDocumentation(node, checker),
            });
          } else if (node.name.text === "SI_UNITS") {
            add({
              name: node.name.text,
              className: undefined,
              kind: "constant",
              node,
              sourcePath,
              folder,
              formulaIds: formulaIdsFromDocumentation(node, checker),
              documentation: readNodeDocumentation(node, checker),
            });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sourceFile);
  }
  return symbols;
}

function typeNameOf(type) {
  return type.aliasSymbol?.getName() ?? type.getSymbol()?.getName() ?? "unknown";
}

function typeToDescriptor(type, checker, depth = 0, seen = new Set()) {
  const typeName = typeNameOf(type);
  if (depth > MAX_TYPE_DEPTH) {
    return { wireType: "unknown", typeName, mcpSerializable: false, limitation: "Maximum metadata type depth exceeded." };
  }
  if (["DecimalInput", "QuantiFiDecimalInstance", "Decimal"].includes(typeName)) {
    return { wireType: "string", format: "decimal-string", typeName, mcpSerializable: true };
  }
  if (typeName === "MajikMoney") {
    return {
      wireType: "object", format: "money", typeName, mcpSerializable: true,
      properties: [
        { name: "amount", optional: false, type: { wireType: "string", format: "decimal-string", typeName: "decimal", mcpSerializable: true } },
        { name: "currency", optional: false, type: { wireType: "string", typeName: "string", mcpSerializable: true } },
      ],
    };
  }
  if (typeName === "Date") {
    return { wireType: "string", format: "iso-datetime", typeName, mcpSerializable: true };
  }
  if (type.flags & ts.TypeFlags.Any) {
    return { wireType: "unknown", typeName: "any", mcpSerializable: false, limitation: "The declaration uses any." };
  }
  if (type.flags & ts.TypeFlags.Unknown) {
    return { wireType: "unknown", typeName, mcpSerializable: false, limitation: "The declaration uses unknown." };
  }
  if (type.flags & ts.TypeFlags.Never) {
    return { wireType: "unknown", typeName: "never", mcpSerializable: false, limitation: "The operation has no representable return value." };
  }
  if (type.flags & (ts.TypeFlags.Void | ts.TypeFlags.Undefined)) {
    return { wireType: "null", typeName: "void", mcpSerializable: true };
  }
  if (type.flags & ts.TypeFlags.StringLike) {
    return { wireType: "string", typeName, mcpSerializable: true };
  }
  if (type.flags & ts.TypeFlags.NumberLike) {
    return { wireType: "number", typeName, mcpSerializable: true };
  }
  if (type.flags & ts.TypeFlags.BooleanLike) {
    return { wireType: "boolean", typeName, mcpSerializable: true };
  }
  if (type.flags & ts.TypeFlags.BigIntLike) {
    return { wireType: "string", format: "bigint-string", typeName, mcpSerializable: true };
  }
  if (type.flags & ts.TypeFlags.Null) {
    return { wireType: "null", typeName: "null", mcpSerializable: true };
  }
  if (type.isUnion()) {
    const alternatives = type.types
      .filter((member) => !(member.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Never)))
      .map((member) => typeToDescriptor(member, checker, depth + 1, seen));
    const serializable = alternatives.every((member) => member.mcpSerializable);
    return {
      wireType: "union", typeName,
      alternatives,
      mcpSerializable: serializable,
      ...(serializable ? {} : { limitation: "At least one union alternative needs a specialized adapter." }),
    };
  }
  if (type.getCallSignatures().length > 0) {
    return { wireType: "unknown", typeName, mcpSerializable: false, limitation: "Callback/function values are not JSON-compatible." };
  }
  if (checker.isArrayType(type) || checker.isTupleType(type)) {
    const argumentsList = checker.getTypeArguments(type);
    const itemType = argumentsList.length === 1
      ? typeToDescriptor(argumentsList[0], checker, depth + 1, seen)
      : { wireType: "union", typeName: "tuple-item", alternatives: argumentsList.map((item) => typeToDescriptor(item, checker, depth + 1, seen)), mcpSerializable: argumentsList.every((item) => typeToDescriptor(item, checker, depth + 1, seen).mcpSerializable) };
    return {
      wireType: "array", typeName,
      items: itemType,
      mcpSerializable: itemType.mcpSerializable,
      ...(itemType.mcpSerializable ? {} : { limitation: "Array elements include unsupported values." }),
    };
  }

  const symbol = type.getSymbol();
  if (symbol && (symbol.flags & ts.SymbolFlags.Class)) {
    return { wireType: "object", typeName, mcpSerializable: false, limitation: "Opaque class instance requires a specialized adapter." };
  }
  const properties = checker.getPropertiesOfType(type);
  if (properties.length === 0 || properties.length > MAX_OBJECT_PROPERTIES) {
    return { wireType: "object", typeName, mcpSerializable: false, limitation: "Object shape is opaque or exceeds the property metadata limit." };
  }
  if (seen.has(type)) {
    return { wireType: "object", typeName, mcpSerializable: false, limitation: "Recursive object types require a specialized adapter." };
  }
  seen.add(type);
  const propertyDescriptors = properties.map((property) => {
    const declaration = property.valueDeclaration ?? property.declarations?.[0];
    if (!declaration) {
      return {
        name: property.getName(),
        optional: Boolean(property.flags & ts.SymbolFlags.Optional),
        type: { wireType: "unknown", typeName: "unknown", mcpSerializable: false, limitation: "Property declaration is unavailable." },
      };
    }
    const propertyType = checker.getTypeOfSymbolAtLocation(property, declaration);
    return {
      name: property.getName(),
      optional: Boolean(property.flags & ts.SymbolFlags.Optional),
      type: typeToDescriptor(propertyType, checker, depth + 1, seen),
    };
  });
  seen.delete(type);
  const serializable = propertyDescriptors.every((property) => property.type.mcpSerializable);
  return {
    wireType: "object", typeName, properties: propertyDescriptors, mcpSerializable: serializable,
    ...(serializable ? {} : { limitation: "At least one object property requires a specialized adapter." }),
  };
}

function publicImportPath(symbol, packageInfo) {
  const subpath = "./" + symbol.folder;
  return packageInfo.exports[subpath]
    ? packageInfo.name + "/" + symbol.folder
    : packageInfo.name;
}

function operationFromSymbol(formulaId, reference, symbol, checker, packageInfo, mapping = "exact") {
  if (!symbol) {
    return {
      formulaId,
      operationId: formulaId + "." + reference.replace(/[^A-Za-z0-9]+/g, "_"),
      name: reference,
      publicApi: {
        importPath: packageInfo.name,
        exportName: reference.split(".").slice(-2, -1)[0] ?? reference,
        memberName: reference.split(".").at(-1) ?? reference,
        memberKind: "unknown",
      },
      parameters: [],
      returns: { wireType: "unknown", typeName: "unknown", mcpSerializable: false, limitation: "Public API declaration could not be resolved." },
      mcpCompatibility: "unsupported",
      mapping: "unresolved",
      limitations: ["Public API declaration could not be resolved from the TypeScript source."],
    };
  }

  const parameters = [];
  let returnType = { wireType: "null", typeName: "void", mcpSerializable: true };
  if (symbol.kind !== "constant") {
    const signature = checker.getSignatureFromDeclaration(symbol.node);
    if (signature) {
      for (const parameter of signature.getParameters()) {
        const declaration = parameter.valueDeclaration ?? parameter.declarations?.[0];
        if (!declaration || !ts.isParameter(declaration)) continue;
        const parameterType = checker.getTypeOfSymbolAtLocation(parameter, declaration);
        parameters.push({
          name: declaration.name && ts.isIdentifier(declaration.name) ? declaration.name.text : parameter.getName(),
          optional: Boolean(declaration.questionToken || declaration.initializer || (parameter.flags & ts.SymbolFlags.Optional)),
          rest: Boolean(declaration.dotDotDotToken),
          ...(readNodeDocumentation(declaration, checker) ? { description: readNodeDocumentation(declaration, checker) } : {}),
          type: typeToDescriptor(parameterType, checker),
        });
      }
      returnType = typeToDescriptor(checker.getReturnTypeOfSignature(signature), checker);
    }
  } else {
    returnType = typeToDescriptor(checker.getTypeAtLocation(symbol.node), checker);
  }

  const limitations = [];
  if (symbol.kind === "constant") limitations.push("This API reference is a value/constant, not a callable operation.");
  for (const parameter of parameters) {
    if (!parameter.type.mcpSerializable) limitations.push("Parameter " + parameter.name + " requires an adapter.");
  }
  if (!returnType.mcpSerializable) limitations.push("Return type requires an adapter.");
  if (mapping !== "exact") limitations.push("This formula ID maps to a grouped family of operations; the consumer must explicitly select the intended operation.");
  const direct = symbol.kind !== "constant" && limitations.length === 0;

  return {
    formulaId,
    operationId: formulaId + "." + symbol.name,
    name: titleFromIdentifier(symbol.name),
    publicApi: {
      importPath: publicImportPath(symbol, packageInfo),
      exportName: symbol.className ?? symbol.name,
      memberName: symbol.name,
      memberKind: symbol.kind,
      sourcePath: symbol.sourcePath,
    },
    parameters,
    returns: returnType,
    mcpCompatibility: direct ? "direct" : symbol.kind === "constant" ? "metadata-only" : "adapter-required",
    mapping,
    limitations,
  };
}

function findApiSymbol(reference, domainId, symbols) {
  const parts = reference.split(".");
  const memberName = parts.at(-1) ?? reference;
  const className = parts.length > 1 ? parts.at(-2) : undefined;
  const folderMatches = symbols.filter((symbol) =>
    symbol.name === memberName &&
    (className === undefined || symbol.className === className) &&
    (symbol.folder === domainId || !className)
  );
  if (folderMatches.length === 1) return folderMatches[0];
  if (folderMatches.length > 1) {
    const inDomain = folderMatches.filter((symbol) => symbol.folder === domainId);
    if (inDomain.length === 1) return inDomain[0];
    return inDomain[0] ?? folderMatches[0];
  }
  const globalMatches = symbols.filter((symbol) =>
    symbol.name === memberName && (className === undefined || symbol.className === className)
  );
  return globalMatches[0];
}

function buildFormulaDescriptors(rows, symbols, checker, packageInfo) {
  const byFormulaTag = new Map();
  for (const symbol of symbols) {
    for (const formulaId of symbol.formulaIds) {
      const current = byFormulaTag.get(formulaId) ?? [];
      current.push(symbol);
      byFormulaTag.set(formulaId, current);
    }
  }

  const descriptors = [];
  for (const row of rows) {
    const domainId = domainForRow(row);
    const domainName = DOMAIN_NAMES.get(domainId) ?? titleFromIdentifier(domainId);
    const references = row.apiReferences;
    for (let index = 0; index < row.formulaIds.length; index += 1) {
      const formulaId = row.formulaIds[index];
      let operationReferences = [];
      if (references.length === 1 && row.formulaIds.length > 1) operationReferences = references;
      else if (references.length === row.formulaIds.length) operationReferences = [references[index]];
      else if (row.formulaIds.length === 1) operationReferences = references;
      else if (references.length > 1) operationReferences = references;
      const resolvedSymbols = operationReferences
        .map((reference) => ({ reference, symbol: findApiSymbol(reference, domainId, symbols) }));
      if (resolvedSymbols.length === 0) {
        const taggedSymbols = byFormulaTag.get(formulaId) ?? [];
        for (const symbol of taggedSymbols) {
          resolvedSymbols.push({
            reference: symbol.className ? symbol.className + "." + symbol.name : symbol.name,
            symbol,
          });
        }
      }
      const exactMapping = resolvedSymbols.length === 1 && (row.apiReferences.length === 0 || row.apiReferences.length === row.formulaIds.length);
      const mapping = exactMapping ? "exact" : "family";
      const operations = resolvedSymbols.map(({ reference, symbol }) =>
        operationFromSymbol(formulaId, reference, symbol, checker, packageInfo, mapping)
      );
      const implementationStatus = row.explicitStatus === "unknown"
        ? (operations.some((operation) => operation.publicApi.memberKind !== "unknown") ? "implemented" : "planned")
        : row.explicitStatus === "validated" ? "implemented" : row.explicitStatus;
      const validationStatus = row.explicitStatus === "validated" ? "validated" : "pending";
      const operationCompatibilities = operations.map((operation) => operation.mcpCompatibility);
      let mcpCompatibility = "unsupported";
      if (operationCompatibilities.length > 0 && operationCompatibilities.every((status) => status === "direct")) {
        mcpCompatibility = "direct";
      } else if (operationCompatibilities.includes("direct")) {
        mcpCompatibility = "partial";
      } else if (operationCompatibilities.some((status) => status === "adapter-required" || status === "metadata-only")) {
        mcpCompatibility = "adapter-required";
      }
      const apiName = operations.find((operation) => operation.publicApi.memberKind !== "unknown")?.name;
      descriptors.push({
        id: formulaId,
        domainId,
        domainName,
        domainCategory: domainId === "numeric" || domainId === "dates" || domainId === "rates" || domainId === "cash-flow" || domainId === "modeling" || domainId === "curves"
          ? "shared-foundation"
          : domainId === "tax" ? "cross-cutting"
          : ["basic-finance","time-value","loans-credit","accounting","business-finance","pricing","cost-accounting","startup-finance","saas-economics","corporate-finance","valuation","investment","equity-markets","fixed-income","derivatives","portfolio-management","quantitative-analysis","risk-management"].includes(domainId)
            ? "financial" : "mathematical",
        name: apiName ?? titleFromIdentifier(formulaId),
        description: row.description || operations[0]?.name || titleFromIdentifier(formulaId),
        sourceIds: row.sourceIds,
        implementationStatus,
        validationStatus,
        mcpCompatibility,
        operations,
        source: { path: "docs/FORMULA_CATALOG.md", line: row.line },
      });
    }
  }
  const seen = new Set();
  for (const descriptor of descriptors) {
    if (seen.has(descriptor.id)) throw new Error("Duplicate formula ID in generated catalogue: " + descriptor.id);
    seen.add(descriptor.id);
  }
  return descriptors.sort((left, right) => left.id.localeCompare(right.id));
}

/** Generates the deterministic TypeScript snapshot used by the public catalogue API. */
export async function generateFormulaCatalog(options = {}) {
  const check = Boolean(options.check);
  const packageInfo = JSON.parse(fs.readFileSync(PACKAGE_PATH, "utf8"));
  const markdown = fs.readFileSync(CATALOGUE_PATH, "utf8");
  const rows = parseFormulaRows(markdown);
  if (rows.length === 0) throw new Error("No formula implementation rows were found in docs/FORMULA_CATALOG.md.");

  if (!ts.sys || typeof ts.sys.fileExists !== "function") {
    throw new Error("The TypeScript compiler API did not expose a compatible system host.");
  }
  const configPath = ts.findConfigFile(ROOT, ts.sys.fileExists, "tsconfig.json");
  if (!configPath) throw new Error("Unable to locate tsconfig.json.");
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
  if (configFile.error) throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText, "\n"));
  const parsedConfig = ts.parseJsonConfigFileContent(configFile.config, ts.sys, ROOT, undefined, configPath);
  const program = ts.createProgram(parsedConfig.fileNames, parsedConfig.options);
  const checker = program.getTypeChecker();
  const symbols = collectPublicApiSymbols(program, checker);
  const descriptors = buildFormulaDescriptors(rows, symbols, checker, packageInfo);

  const catalogue = {
    schemaVersion: "1.0.0",
    generatedFrom: "docs/FORMULA_CATALOG.md",
    generatedFormulaCount: descriptors.length,
    formulas: descriptors,
  };
  const output = [
    "/* This file is generated by scripts/generate-formula-catalog.mjs. Do not edit directly. */",
    'import type { FormulaDescriptor } from "./types.js";',
    "",
    "export const GENERATED_FORMULA_CATALOG = " + JSON.stringify(catalogue.formulas, null, 2) + " as const satisfies readonly FormulaDescriptor[];",
    "",
  ].join("\n");

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  if (check) {
    if (!fs.existsSync(OUTPUT_PATH)) throw new Error("Generated catalogue is missing. Run npm run catalog:generate.");
    const existing = fs.readFileSync(OUTPUT_PATH, "utf8");
    if (existing !== output) throw new Error("Generated formula catalogue is stale. Run npm run catalog:generate.");
    return { formulaCount: descriptors.length, operationCount: descriptors.reduce((total, formula) => total + formula.operations.length, 0), changed: false };
  }
  fs.writeFileSync(OUTPUT_PATH, output, "utf8");
  return { formulaCount: descriptors.length, operationCount: descriptors.reduce((total, formula) => total + formula.operations.length, 0), changed: true };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    const result = await generateFormulaCatalog({ check: process.argv.includes("--check") });
    const action = result.changed ? "Generated" : "Verified";
    process.stdout.write(action + " " + result.formulaCount + " formula descriptors and " + result.operationCount + " operation references.\n");
  } catch (error) {
    process.stderr.write((error instanceof Error ? error.message : String(error)) + "\n");
    process.exitCode = 1;
  }
}
