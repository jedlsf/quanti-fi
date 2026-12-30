import { chmod, access } from "node:fs/promises";
import { resolve } from "node:path";

const executable = resolve(import.meta.dirname, "../dist/cli.js");

try {
  await access(executable);
} catch {
  throw new Error("The CLI build output is missing: " + executable);
}

await chmod(executable, 0o755);
console.log("Prepared quantifi CLI executable.");
