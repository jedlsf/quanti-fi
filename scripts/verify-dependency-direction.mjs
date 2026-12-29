import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));

const consumerSdkPackage = /(?:^|\/)majik-(?:product|service|subscription)(?:$|[-/])/i;
const dependencySections = [
  "dependencies",
  "optionalDependencies",
  "peerDependencies",
  "devDependencies",
];
const offenders = [];

for (const section of dependencySections) {
  for (const name of Object.keys(manifest[section] ?? {})) {
    if (consumerSdkPackage.test(name)) {
      offenders.push(`package.json ${section}: ${name}`);
    }
  }
}

function visit(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      visit(path);
      continue;
    }
    if (!entry.isFile() || !/\.tsx?$/.test(entry.name)) continue;

    const source = readFileSync(path, "utf8");
    const imports = source.matchAll(/(?:from\s*|import\s*\(|require\s*\(|import\s*)["']([^"']+)["']/g);
    for (const match of imports) {
      if (consumerSdkPackage.test(match[1])) {
        offenders.push(`${path.slice(root.length + 1)} imports ${match[1]}`);
      }
    }
  }
}

visit(resolve(root, "src"));

assert.deepEqual(
  offenders,
  [],
  "QuantiFi must remain a lower-level dependency and must not depend on consumer industry SDKs.",
);
console.log("Verified dependency direction: QuantiFi does not depend on Majik Product, Majik Service, or Majik Subscription packages.");
