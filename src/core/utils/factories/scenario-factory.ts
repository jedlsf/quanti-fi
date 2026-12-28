import { createScenario, type Scenario } from "../../modeling/modeling.js";

/** Public utility alias for creating a named, immutable scenario overlay. */
export function createScenarioRecord<T extends Readonly<Record<string, unknown>>>(
  name: string,
  assumptions: T,
): Scenario<T> {
  return createScenario(name, assumptions);
}
