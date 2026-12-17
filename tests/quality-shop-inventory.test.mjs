import assert from "node:assert/strict";
import test from "node:test";
import {
  equipmentStatus,
  updateInventory,
} from "../apps/web/src/app/inventoryUpdate.ts";
import { gameCoins, cosmetics } from "../packages/shared/dist/game.js";
const paid = { outfit: { suit: "suit.ion" }, balance: 30, owned: ["suit.ion"] };
const command = { action: "buy", item: "suit.ion" };
test("lost purchase response performs a single write and a fresh read for the same account", async () => {
  const calls = [];
  const result = await updateInventory(
    {
      purchase: async (id, cmd) => {
        calls.push(["POST", id, cmd]);
        throw Error("lost response");
      },
      shop: async (id) => {
        calls.push(["GET", id]);
        return paid;
      },
    },
    "test",
    command,
    new AbortController().signal,
  );
  assert.equal(result.balance, 30);
  assert.equal(equipmentStatus(result, command.item), "equipped");
  assert.deepEqual(calls, [
    ["POST", "test", command],
    ["GET", "test"],
  ]);
});
test("two-tab purchase and already-owned equipment report the server state", () => {
  assert.equal(equipmentStatus({ ...paid, outfit: {} }, "suit.ion"), "owned");
  assert.equal(
    equipmentStatus({ ...paid, outfit: {} }, "suit.classic"),
    "equipped",
  );
  assert.equal(equipmentStatus(paid, "suit.lynx"), "unconfirmed");
});
test("cancelled account cannot trigger a follow-up read", async () => {
  const controller = new AbortController();
  let reads = 0;
  await assert.rejects(
    updateInventory(
      {
        purchase: async () => {
          controller.abort();
          throw Error("account changed");
        },
        shop: async () => {
          reads++;
          return paid;
        },
      },
      "old",
      command,
      controller.signal,
    ),
    { name: "AbortError" },
  );
  assert.equal(reads, 0);
});
test("cosmetic economy at 40% and 80% accuracy", (t) => {
  const prices = cosmetics.map((item) => item.price).filter(Boolean);
  const first = Math.min(...prices),
    last = Math.max(...prices);
  assert.deepEqual([first, last], [20, 160]);
  // 40% and 80% accuracy, no timeouts. The quiz show pays for cleared levels only.
  for (const [mode, count] of [
    ["Quick / sprint", 5],
    ["Training / online", 10],
    ["Training", 20],
    ["Pyramid", 15],
  ]) {
    for (const accuracy of [0.4, 0.8]) {
      const correct = count * accuracy;
      const amount = gameCoins(
        correct,
        mode === "Pyramid" ? 0 : count - correct,
      );
      t.diagnostic(
        [
          mode,
          count,
          accuracy,
          amount,
          Math.ceil(first / amount),
          Math.ceil(last / amount),
        ].join(" | "),
      );
      assert.equal(
        amount,
        correct * 10 +
          (mode === "Pyramid" ? 0 : (count - correct) * 4) +
          (correct >= 8 ? 10 : 0),
      );
    }
  }
});
