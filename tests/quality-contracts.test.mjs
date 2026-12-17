import assert from "node:assert/strict";
import test from "node:test";
import {
  queueStateSchema,
  shopStateSchema,
  playFeaturesSchema,
} from "../packages/shared/dist/game.js";

test("Invalid discovery responses, mismatched outfits and unusable queues fail at the response boundary", () => {
  assert.throws(() =>
    playFeaturesSchema.parse({ training: true, online: "false" }),
  );
  const queue = {
    status: "waiting",
    mode: "RANKED",
    capacity: 4,
    language: "pt",
    expiresAt: "2026-12-15T10:05:00Z",
  };
  assert.deepEqual(queueStateSchema.parse(queue), queue);
  for (const patch of [
    { capacity: 3 },
    { expiresAt: "NaN" },
    { language: "xx" },
    { status: "matched" },
  ])
    assert.throws(() => queueStateSchema.parse({ ...queue, ...patch }));
  const inventory = {
    balance: 40,
    owned: ["suit.ion"],
    outfit: { suit: "suit.ion" },
  };
  assert.deepEqual(shopStateSchema.parse(inventory), inventory);
  for (const patch of [
    { balance: -2 },
    { owned: [] },
    { outfit: { badge: "suit.ion" } },
  ])
    assert.throws(() => shopStateSchema.parse({ ...inventory, ...patch }));
});
