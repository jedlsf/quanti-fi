import { QuantiFiError } from "../../errors/quanti-fi-error.js";
import { parsePayload } from "../payload/parse-payload.js";
import { migratePayload } from "./migrate-payload.js";
import type { PayloadEnvelope, PayloadMigration } from "../payload/payload-types.js";

/**
 * Upgrades an untrusted payload through a deterministic caller-supplied migration chain.
 * Migration handlers may retain their precise input types; the payload data is passed
 * through the version-specific handler and remains subject to that handler's validation.
 * Exactly one migration must exist for each kind and source version along the path.
 */
export function upgradePayload(
  input: unknown,
  migrations: readonly PayloadMigration<never, unknown>[],
  currentVersion: number,
  expectedKind?: string,
): PayloadEnvelope {
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 1) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Current payload version must be a positive safe integer.");
  }
  let payload: PayloadEnvelope = parsePayload(input, expectedKind ? { expectedKind } : {});
  if (payload.version > currentVersion) {
    throw new QuantiFiError("UNSUPPORTED_PAYLOAD_VERSION", "Payload is newer than the requested current version.", {
      version: payload.version, currentVersion,
    });
  }
  while (payload.version < currentVersion) {
    const candidates = migrations.filter((item) => item.kind === payload.kind && item.fromVersion === payload.version);
    if (candidates.length === 0) {
      throw new QuantiFiError("MIGRATION_NOT_FOUND", "No migration exists for the next payload version.", {
        kind: payload.kind, fromVersion: payload.version,
      });
    }
    if (candidates.length > 1) {
      throw new QuantiFiError("AMBIGUOUS_MIGRATION", "More than one migration matches the next payload version.", {
        kind: payload.kind, fromVersion: payload.version,
      });
    }
    const migration = candidates[0];
    if (migration.toVersion > currentVersion) {
      throw new QuantiFiError("UNSUPPORTED_PAYLOAD_VERSION", "Migration would skip beyond the requested current version.");
    }
    payload = migratePayload(payload as PayloadEnvelope<string, never>, migration);
  }
  return payload;
}
