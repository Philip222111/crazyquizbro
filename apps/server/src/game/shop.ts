import { Prisma } from "@prisma/client";
import {
  cosmeticById,
  cosmetics,
  gameCoins,
  type Outfit,
  type ShopCommand,
  type ShopState,
} from "@mindclash/shared/game";
import { stateConflict } from "./domain.js";
import type { Tx } from "./store.js";

const prices = Object.fromEntries(
  cosmetics
    .filter((item) => item.price > 0)
    .map((item) => [item.id, item.price]),
);

export async function grantCoins(
  tx: Tx,
  reference: string,
  players: { userId: string | null; correct: number; incorrect: number }[],
) {
  const data = players.flatMap(({ userId, correct, incorrect }) => {
    const amount = gameCoins(correct, incorrect);
    return userId && amount > 0 ? [{ userId, reference, amount }] : [];
  });
  if (data.length)
    await tx.coinEntry.createMany({ data, skipDuplicates: true });
}

export async function awardMatch(tx: Tx, matchId: string) {
  const players = await tx.matchParticipant.findMany({
    where: {
      matchId,
      kind: "HUMAN",
      playerId: { not: null },
      gamePhase: "FINISHED",
    },
    select: { playerId: true, correctCount: true, wrongCount: true },
  });
  await grantCoins(
    tx,
    "game:" + matchId,
    players.map((p) => ({
      userId: p.playerId,
      correct: p.correctCount,
      incorrect: p.wrongCount,
    })),
  );
}

export async function inventory(tx: Tx, userId: string): Promise<ShopState> {
  const [sum, purchases, equipment] = await Promise.all([
    tx.coinEntry.aggregate({ where: { userId }, _sum: { amount: true } }),
    tx.coinEntry.findMany({
      where: { userId, amount: { lt: 0 } },
      select: { reference: true },
    }),
    tx.equipment.findMany({ where: { userId } }),
  ]);
  const owned = purchases.map((row) => row.reference.slice(5)).sort();
  const outfit: Outfit = {};
  for (const { item, slot } of equipment) {
    const entry = cosmeticById.get(item);
    if (entry && entry.slot === slot && owned.includes(item))
      outfit[entry.slot] = item;
  }
  return { balance: sum._sum.amount ?? 0, owned, outfit, prices };
}

// Caller holds this user's row lock until both the debit and equipment change commit.
export async function changeEquipment(
  tx: Tx,
  userId: string,
  command: ShopCommand,
) {
  const item = cosmeticById.get(command.item);
  if (!item) throw stateConflict();
  const current = await inventory(tx, userId);
  if (item.price && !current.owned.includes(item.id)) {
    if (
      command.action !== "buy" ||
      current.balance < item.price ||
      (command.expectedPrice !== undefined &&
        command.expectedPrice !== item.price)
    )
      throw stateConflict();
    await tx.coinEntry.create({
      data: { userId, reference: "item:" + item.id, amount: -item.price },
    });
  } else if (command.action === "buy") return current;
  const slot = item.slot;
  if (item.price)
    await tx.equipment.upsert({
      where: { userId_slot: { userId, slot } },
      create: { userId, slot, item: item.id },
      update: { item: item.id },
    });
  else await tx.equipment.deleteMany({ where: { userId, slot } });
  return inventory(tx, userId);
}

// Only worn, purchased cosmetics are visible to the room. Never send inventory or balances.
export async function lobbyOutfits(tx: Tx, users: string[]) {
  const outfits = new Map<string, Outfit>();
  if (!users.length) return outfits;
  const rows = await tx.$queryRaw<
    { userId: string; item: string; slot: string }[]
  >`
    SELECT e."userId", e.slot, e.item FROM "Equipment" e
    JOIN "CoinEntry" c ON c."userId" = e."userId"
      AND c.reference = 'item:' || e.item AND c.amount < 0
    WHERE e."userId" IN (${Prisma.join(users.map((id) => Prisma.sql`${id}::uuid`))})`;
  for (const { userId, slot, item } of rows) {
    const entry = cosmeticById.get(item);
    if (!entry || entry.slot !== slot) continue;
    const outfit: Outfit = outfits.get(userId) ?? {};
    outfit[entry.slot] = item;
    outfits.set(userId, outfit);
  }
  return outfits;
}
