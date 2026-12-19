import { test } from "node:test";
import assert from "node:assert/strict";
import {
  availabilitySchema,
  resultResponseSchema,
  profileResponseSchema,
  publicProfileSchema,
  deletedProfileSchema,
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

test("account responses require complete private data and discard unrelated public fields", () => {
  const profile = {
    id: "test",
    username: "tester",
    displayName: "Test",
    accent: "violett",
    banner: "sample",
    avatar: "sample",
  };
  assert.deepEqual(
    publicProfileSchema.parse({ ...profile, email: "private@example.test" }),
    profile,
  );
  assert.equal(
    publicProfileSchema.safeParse({ ...profile, bio: false }).success,
    false,
  );
  assert.equal(
    publicProfileSchema.safeParse({ ...profile, joinedAt: "future" }).success,
    false,
  );
  assert.equal(
    publicProfileSchema.safeParse({ ...profile, schemaVersion: 3 }).success,
    false,
  );
  assert.equal(
    deletedProfileSchema.safeParse({ deleted: false }).success,
    false,
  );
  const account = {
    ...profile,
    revision: 1,
    email: "test@example.test",
    emailVerified: true,
    interestTopics: [],
    trainingPresets: [],
    visibilityChosen: false,
    updatedAt: "2026-12-20T00:00:00Z",
    joinedAt: "2026-01-01T00:00:00Z",
    complete: 1,
    privacy: {
      publicProfile: false,
      bio: false,
      interests: false,
      signature: false,
      joinedAt: false,
    },
    edit: {
      displayName: "Test",
      bio: "",
      avatar: null,
      banner: null,
      accent: "violett",
    },
    settings: { language: "de", showInterestsOnDashboard: false },
    knowledge: { favorites: [], loadout: [], interests: [] },
  };
  assert.deepEqual(profileResponseSchema.parse(account), account);
  for (const patch of [
    { privacy: {} },
    { edit: {} },
    { settings: { language: "de" } },
    { edit: { ...account.edit, bio: 1 } },
    { knowledge: { ...account.knowledge, favorites: [false] } },
  ])
    assert.equal(
      profileResponseSchema.safeParse({ ...account, ...patch }).success,
      false,
    );
});
