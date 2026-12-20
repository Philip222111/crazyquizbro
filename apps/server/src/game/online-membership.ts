import { gameNotFound, type Tx } from "./store.js";

export const activePlayer = {
  status: "ACTIVE",
  emailVerified: true,
  profile: { isNot: null },
} as const;
export const rankedPlayer = {
  ...activePlayer,
  guest: false,
  settings: { profileVisibility: "PUBLIC" },
} as const;
export const friendKey = (one: string, other: string) =>
  [one, other].sort().join(":");

export async function blockedPairs(
  tx: Tx,
  ids: string[],
  others: string[] = ids,
) {
  const rows = await tx.coreBlock.findMany({
    where: {
      OR: [
        { userId: { in: ids }, blockedId: { in: others } },
        { userId: { in: others }, blockedId: { in: ids } },
      ],
    },
    select: { userId: true, blockedId: true },
  });
  return new Set(
    rows.map(({ userId, blockedId }) => friendKey(userId, blockedId)),
  );
}

export async function requireFriend(tx: Tx, id: string, userId: string) {
  const friendship = await tx.coreFriendship.findUnique({
    where: { id: friendKey(id, userId) },
  });
  if (
    !friendship?.accepted ||
    (await blockedPairs(tx, [id], [userId])).size ||
    !(await tx.user.count({ where: { ...activePlayer, id: userId } }))
  )
    throw gameNotFound();
}
