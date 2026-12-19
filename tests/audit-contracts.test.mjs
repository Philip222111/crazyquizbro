import { test } from "node:test";
import assert from "node:assert/strict";
import {
  availabilitySchema,
  resultResponseSchema,
  profileResponseSchema,
  snapshotSchema,
  statisticsResponseSchema,
} from "../packages/shared/dist/responses.js";

test("invalid nested fields and extra versions are rejected before rendering", () => {
  const availability = availabilitySchema(5);
  assert.deepEqual(availability.parse({ available: 6 }), {
    available: 6,
    maximum: 6,
    canStart: true,
  });
  for (const bad of [
    { available: "5" },
    { available: -2 },
    { available: 2, canStart: true },
    { available: 3, maximum: 4 },
  ])
    assert.equal(availability.safeParse(bad).success, false);
  assert.equal(
    profileResponseSchema.safeParse({ privacy: { publicProfile: "no" } })
      .success,
    false,
  );
  const result = {
    matchId: "a",
    version: 4,
    startedAt: "2026-12-19T00:00:00Z",
    endedAt: "2026-12-19T00:01:00Z",
    durationMs: 60000,
    own: { correct: 1, incorrect: 2, timeout: 2 },
    scoring: null,
  };
  assert.deepEqual(resultResponseSchema.parse(result), result);
  for (const patch of [
    { schemaVersion: 2 },
    { own: { ...result.own, timeout: -1 } },
    { review: [{}] },
    { scoring: { own: null } },
  ])
    assert.equal(
      resultResponseSchema.safeParse({ ...result, ...patch }).success,
      false,
    );
  assert.equal(
    snapshotSchema.safeParse({ round: { phase: "other" } }).success,
    false,
  );
  assert.equal(
    statisticsResponseSchema.safeParse({ categories: [null] }).success,
    false,
  );
});
