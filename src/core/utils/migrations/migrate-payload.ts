import { QuantiFiError } from "../../errors/quanti-fi-error.js";
import { buildPayload } from "../payload/build-payload.js";
import type { PayloadEnvelope, PayloadMigration } from "../payload/payload-types.js";

/** Applies exactly one explicitly supplied migration without mutating the source payload. */
export function migratePayload<TFrom, TTo>(
  payload: PayloadEnvelope<string, TFrom>,
  migration: PayloadMigration<TFrom, TTo>,
): PayloadEnvelope<string, TTo> {
  if (payload.kind !== migration.kind || payload.version !== migration.fromVersion) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Migration kind or source version does not match the payload.", {
      kind: payload.kind, version: payload.version, migrationKind: migration.kind, fromVersion: migration.fromVersion,
    });
  }
  if (!Number.isSafeInteger(migration.toVersion) || migration.toVersion <= migration.fromVersion) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Migration target version must be a greater positive integer.");
  }
  try {
    return buildPayload({ kind: payload.kind, version: migration.toVersion, data: migration.migrate(payload.data) });
  } catch (cause) {
    if (cause instanceof QuantiFiError) throw cause;
    throw new QuantiFiError("MIGRATION_FAILED", "Payload migration function failed.", {
      kind: payload.kind, fromVersion: migration.fromVersion, toVersion: migration.toVersion,
    }, { cause });
  }
}
