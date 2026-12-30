# QuantiFi CLI

QuantiFi includes a Commander-based command-line interface that exposes the calculation functions in the same public domain façades and package exports used by JavaScript and TypeScript consumers.

The CLI does not duplicate formula implementations. Its domain and operation commands are discovered from the package's runtime exports, so the command catalogue follows the SDK surface.

## Install and launch

Run the package directly with npm:

```sh
npx --yes @thezelijah/quanti-fi --help
npx --yes @thezelijah/quanti-fi domains
```

Install globally to use the `quantifi` command:

```sh
npm install --global @thezelijah/quanti-fi
quantifi --help
quantifi --version
```

The package exposes both `quanti-fi` and `quantifi` executable names. The package-matching `quanti-fi` binary is used by the standard `npx @thezelijah/quanti-fi` invocation.

Node.js versions follow the package engine requirement: `^22.12.0 || ^24.0.0 || >=26.0.0`.

## Discover the API

List all available namespaces and their operation counts:

```sh
quantifi domains
quantifi domains --json
```

List a domain's public operations:

```sh
quantifi operations basic-finance
quantifi operations risk-management
quantifi operations linear-algebra --json
```

Inspect a calculation and its discovered JavaScript parameter names:

```sh
quantifi describe basic-finance ratio
quantifi describe derivatives forward-price --json
```

Every domain also has nested Commander help:

```sh
quantifi basic-finance --help
quantifi basic-finance ratio --help
```

The command catalogue is generated from `QuantiFi`'s static namespaces and the package root's named callable exports. It includes public static façade methods, exported functions, and instance methods on exported classes. TypeScript-only types are not runtime values and therefore are not invocable commands. Instance methods require a `--receiver-json` descriptor, described below.

The machine-readable formula catalogue exposed by `QuantiFi.Catalog` is also available as the `catalog` CLI namespace. Use it to look up stable formula IDs, search formulas, inspect parameter and return-type metadata, and review implementation/validation status:

```sh
quantifi catalog get-formula-descriptor --formula-id BF.CAGR --json
quantifi catalog search-formula-catalog --query "annual growth" --json
quantifi catalog get-formula-catalog-stats --json
```

This namespace exposes descriptive metadata only. Formula implementations continue to be invoked through their normal QuantiFi domain commands; the catalogue is not an execution registry.

## Run calculations

The syntax is:

```text
quantifi <domain> <operation> [parameter flags] [output flags]
```

Examples:

```sh
# Shared mathematical foundations
quantifi arithmetic square-root --value 16
quantifi arithmetic power --base 2 --exponent 10
quantifi number-theory greatest-common-divisor --left '{"$bigint":"84"}' --right '{"$bigint":"30"}'

# Financial calculations
quantifi basic-finance ratio --numerator 12 --denominator 4
quantifi basic-finance cagr --beginning-value 100 --ending-value 150 --periods 5
quantifi statistics mean --values '[10,20,30,40]'
```

Flags are generated from the function's runtime parameter names. Camel-case parameters use kebab-case CLI flags, such as `periodsPerYear` becoming `--periods-per-year`. Use `quantifi describe <domain> <operation>` or the operation's `--help` output to confirm the exact signature.

An operation may also receive its values through one of the following input forms:

| Input | Purpose |
|---|---|
| `--param name=value` | Supply named parameters; repeat the flag for multiple fields. |
| `--params-json '<object>'` | Supply a named JSON object. Multi-parameter functions map object keys to parameter names; one-object-argument functions receive the object as their input. |
| `--args-json '<array>'` | Supply positional arguments in the exact order of the JavaScript function signature. |
| `--input-file <path>` | Load a UTF-8 JSON object or positional JSON array from a file. |

Choose one input source per invocation. Do not combine parameter flags with JSON input options.

The generic `run` command is available for JSON-based invocation:

```sh
quantifi run arithmetic power --args-json '[2,10]' --json
quantifi run basic-finance ratio --params-json '{"numerator":"12","denominator":"4"}' --json
```

## Instance-method receivers

Some public classes expose useful calculations as instance methods. These commands are listed in the same domain catalogue, but need a receiver created through a public static factory or an explicitly selected constructor. Supply a JSON object using `--receiver-json`:

```sh
quantifi curves value-at \
  --receiver-json '{"$factory":"create","args":[{"points":[{"x":"0","y":"0"},{"x":"10","y":"10"}],"interpolation":"linear"}]}' \
  --x 5
```

The descriptor supports:

```json
{"$factory":"create","args":[{"points":[],"interpolation":"linear"}]}
{"$constructor":true,"args":[...]}
```

Use the class's documented factory when one exists. Constructor mode is explicit because the runtime constructor may impose invariants that JSON alone cannot prove. The CLI invokes only runtime-visible factory or constructor functions.

## Currency inputs

Currency-bearing APIs expect actual `MajikMoney` objects, not untyped numeric amounts. The CLI supports an explicit JSON marker that constructs the same `MajikMoney` type used by SDK callers:

```sh
quantifi basic-finance percentage-of \
  --base '{"$money":{"amount":"1000.00","currency":"PHP"}}' \
  --rate '"0.05"'
```

The equivalent marker can be written as:

```json
{
  "$type": "MajikMoney",
  "amount": "1000.00",
  "currency": "PHP"
}
```

The marker can be nested inside objects and arrays. Money inputs are constructed with `MajikMoney.fromMajor`; there is no implicit currency conversion. Exact integer APIs use the `$bigint` marker, for example `{"$bigint":"12345678901234567890"}`, or `{"$type":"bigint","value":"123"}`. All other JSON-native values are passed to the original API and validated by that API.

## Precision and input values

Financial calculations should use decimal strings where exact decimal representation matters. JSON numeric tokens are parsed as JavaScript numbers before reaching QuantiFi. To preserve a decimal string, pass it as a JSON string:

```sh
quantifi basic-finance cagr \
  --beginning-value '"100.00"' \
  --ending-value '"125.75"' \
  --periods '"3"'
```

For arrays and nested objects, use JSON values. Date strings, currency codes, day-count conventions, units, and market assumptions must be supplied according to the individual API's documented contract.

## Output formats

The default output is formatted for people. Scalars are highlighted, nested objects are rendered as labeled fields, and arrays of records are shown as aligned tables when practical.

| Flag | Behavior |
|---|---|
| *(default)* or `--format human` | Formatted terminal output on stdout. |
| `--format json` or `--json` | The original calculation return value serialized as JSON on stdout, without a CLI success wrapper. |
| `--format both` | Human-readable output on stderr and raw JSON on stdout. |
| `--no-color` | Disable ANSI color output. Also respects the `NO_COLOR` environment variable. |
| `--compact` | Emit compact JSON when using `json` or `both`. |

The split-channel `both` mode keeps stdout machine-readable, so a calling process can pipe or capture JSON without parsing the human summary:

```sh
quantifi statistics mean --values '[10,20,30]' --format both > result.json
```

The JSON value is the result returned by the original QuantiFi operation. JSON cannot represent every JavaScript runtime value natively; `bigint` values are encoded as decimal strings, `Map` values as JSON objects, `Set` values as arrays, and `Uint8Array` values as numeric arrays. Values that implement their own `toJSON()` method use that method.

## Exit codes

| Code | Meaning |
|---:|---|
| `0` | The calculation or discovery command completed successfully. |
| `1` | A calculation, input validation, or runtime operation failed. |
| `2` | Command usage, unknown namespace, or CLI argument parsing failed. |

In JSON output modes, operation failures are written to stdout as an `error` object. Human output mode writes the error message to stderr.

## Scope and assumptions

The CLI runs calculations locally using the inputs provided. It does not retrieve market data, choose tax or accounting policy, connect to brokers, execute trades, or maintain business records. The caller remains responsible for selecting valid assumptions, dates, conventions, rates, currencies, and market observations.

For formula definitions, constraints, and return types, see the [API Reference](API_REFERENCE.md), [Formula Catalogue](docs/FORMULA_CATALOG.md), and method-level JSDoc in the package source.
