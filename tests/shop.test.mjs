import test from "node:test";
import assert from "node:assert/strict";
import {
  cosmetics,
  cosmeticById,
  slots,
  shopCommand,
  selectedVariant,
  gameCoins,
} from "../packages/shared/dist/game.js";

test("The wardrobe catalog keeps a free default per slot and unique stable purchase references", () => {
  assert.equal(cosmetics.length, cosmeticById.size);
  assert.equal(slots.length, 10);
  assert.equal(cosmetics.filter((item) => item.price > 0).length, 100);
  for (const slot of slots) {
    const collection = cosmetics.filter((i) => i.slot === slot);
    assert.deepEqual(
      collection.filter((i) => i.price === 0).map((i) => i.id),
      [slot + ".classic"],
    );
    for (const item of collection) {
      assert.equal(selectedVariant({ [slot]: item.id }, slot), item.variant);
      assert.ok(Number.isInteger(item.price) && item.price >= 0);
      assert.ok(
        shopCommand.safeParse({ action: "buy", item: item.id }).success,
      );
    }
  }
  assert.equal(selectedVariant({ helmet: "paint.jade" }, "helmet"), 0);
});

test("No client-specified wallet, amount, payment or other account can be submitted", () => {
  for (const command of [
    { action: "deposit", item: "paint.ember" },
    { action: "buy", item: "invalid" },
    { action: "buy", item: "paint.ember", price: 0 },
    { action: "equip", item: "helmet.halo", userId: "somebody" },
    { action: "buy", item: "pet.luna", balance: 2000 },
  ]) {
    assert.equal(shopCommand.safeParse(command).success, false);
  }
  assert.equal(gameCoins(0, 0), 0);
  assert.equal(gameCoins(0, 5), 20);
  assert.equal(gameCoins(3, 2), 38);
});

test("the mastery reward is earned once per game at eight correct answers", () => {
  assert.equal(gameCoins(7, 3), 82);
  assert.equal(gameCoins(8, 2), 98);
  assert.equal(gameCoins(15, 0), 160);
});
