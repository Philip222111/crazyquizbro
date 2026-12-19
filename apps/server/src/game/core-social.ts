import { addFriendDetails } from "./friend-details.js";
import type { Prisma } from "@prisma/client";
import { normalizeUsername } from "@mindclash/shared";
import type { CorePlayer, CoreSocial } from "@mindclash/shared/game";
import { activePlayer, blockedPairs, friendKey } from "./online-membership.js";
import { stateConflict } from "./domain.js";
import { gameNotFound, type Tx } from "./store.js";

const identity = {
  id: true,
  username: true,
  profile: { select: { displayName: true } },
} as const satisfies Prisma.UserSelect;
type Player = Prisma.UserGetPayload<{ select: typeof identity }>;
const player = (row: Player): CorePlayer => ({
  id: row.id,
  username: row.username,
  displayName: row.profile?.displayName ?? row.username,
});

export async function searchPlayers(tx: Tx, id: string, term: string) {
  const exact = term.startsWith("@");
  const prefix = term.replace(/[\\%_]/g, "\\$&");
  const rows = await tx.user.findMany({
    where: {
      ...activePlayer,
      id: { not: id },
      coreBlocks: { none: { blockedId: id } },
      coreBlockedBy: { none: { userId: id } },
      OR: exact
        ? [{ username: normalizeUsername(term.slice(1)) }]
        : [
            { username: normalizeUsername(term) },
            {
              settings: { profileVisibility: "PUBLIC" },
              OR: [
                { username: { startsWith: prefix, mode: "insensitive" } },
                {
                  profile: {
                    displayName: { startsWith: prefix, mode: "insensitive" },
                  },
                },
              ],
            },
          ],
    },
    select: { ...identity, settings: { select: { profileVisibility: true } } },
    orderBy: { username: "asc" },
    take: 20,
  });
  return rows.map((row) =>
    player(
      row.settings?.profileVisibility === "PUBLIC"
        ? row
        : { ...row, profile: null },
    ),
  );
}

// Header refreshes only need a count. Never load friend profiles or presence here.
export async function invitationCount(tx: Tx, now: Date, id: string) {
  const [lobbies, shows] = await Promise.all([
    tx.coreInvite.count({
      where: {
        userId: id,
        lobby: {
          match: {
            gamePhase: "WAITING_FOR_PLAYERS",
            gameDueAt: { gt: now },
            creator: { isNot: null },
          },
        },
      },
    }),
    tx.quizshowInvite.count({
      where: {
        userId: id,
        host: activePlayer,
        room: { phase: "LOBBY", expiresAt: { gt: now } },
      },
    }),
  ]);
  return { count: lobbies + shows };
}

export async function social(
  tx: Tx,
  now: Date,
  id: string,
): Promise<CoreSocial> {
  const [relationships, blocks, invites, shows] = await Promise.all([
    tx.coreFriendship.findMany({
      where: {
        OR: [
          { requesterId: id, recipient: activePlayer },
          { recipientId: id, requester: activePlayer },
        ],
      },
      include: {
        requester: { select: identity },
        recipient: { select: identity },
      },
      orderBy: { id: "asc" },
    }),
    tx.coreBlock.findMany({
      where: { userId: id, blocked: activePlayer },
      select: { blocked: { select: identity } },
    }),
    tx.coreInvite.findMany({
      where: {
        userId: id,
        lobby: {
          match: { gamePhase: "WAITING_FOR_PLAYERS", gameDueAt: { gt: now } },
        },
      },
      select: {
        matchId: true,
        lobby: {
          select: {
            match: {
              select: { creator: { select: identity }, createdAt: true },
            },
          },
        },
      },
      orderBy: { lobby: { match: { createdAt: "desc" } } },
      take: 30,
    }),
    tx.quizshowInvite.findMany({
      where: {
        userId: id,
        host: activePlayer,
        room: { phase: "LOBBY", expiresAt: { gt: now } },
      },
      select: { roomId: true, host: { select: identity } },
      orderBy: { room: { expiresAt: "desc" } },
      take: 30,
    }),
  ]);
  const result: CoreSocial = {
    friends: [],
    incoming: [],
    outgoing: [],
    blocked: blocks.map(({ blocked }) => player(blocked)),
    invitations: [],
  };
  for (const row of relationships) {
    const sent = row.requesterId === id;
    result[row.accepted ? "friends" : sent ? "outgoing" : "incoming"].push(
      player(sent ? row.recipient : row.requester),
    );
  }
  await addFriendDetails(tx, result.friends, now);
  result.invitations = invites.flatMap(({ matchId, lobby }) => {
    const host = lobby.match.creator;
    return host ? [{ matchId, host: player(host).displayName }] : [];
  });
  for (const { roomId, host } of shows)
    result.invitations.push({ roomId, host: player(host).displayName });
  return result;
}

export type SocialAction =
  "request" | "accept" | "remove" | "block" | "unblock";
export async function changeSocial(
  tx: Tx,
  id: string,
  other: string,
  action: SocialAction,
) {
  if (id === other) throw gameNotFound();
  if (!(await tx.user.count({ where: { id: other, ...activePlayer } })))
    throw gameNotFound();
  const key = friendKey(id, other);
  const block = { userId: id, blockedId: other };
  if (action === "block" || action === "remove") {
    await tx.quizshowInvite.deleteMany({
      where: {
        OR: [
          { userId: id, hostId: other },
          { userId: other, hostId: id },
        ],
      },
    });
    await tx.coreInvite.deleteMany({
      where: {
        ...(action === "remove" ? { lobby: { rematchOf: null } } : {}),
        OR: [
          { userId: id, lobby: { match: { creatorId: other } } },
          { userId: other, lobby: { match: { creatorId: id } } },
        ],
      },
    });
  }
  if (action === "block") {
    await tx.coreBlock.upsert({
      where: { userId_blockedId: block },
      create: block,
      update: {},
    });
    await tx.coreFriendship.deleteMany({ where: { id: key } });
  } else if (action === "unblock") {
    await tx.coreBlock.deleteMany({ where: block });
  } else if (action === "remove") {
    await tx.coreFriendship.deleteMany({ where: { id: key } });
  } else {
    if ((await blockedPairs(tx, [id], [other])).size) throw gameNotFound();
    const relationship = await tx.coreFriendship.findUnique({
      where: { id: key },
    });
    if (action === "request") {
      if (!relationship) {
        const open = await tx.coreFriendship.count({
          where: { requesterId: id, accepted: false },
        });
        if (open >= 30) throw stateConflict();
        await tx.coreFriendship.create({
          data: { id: key, requesterId: id, recipientId: other },
        });
      }
    } else {
      if (!relationship || relationship.recipientId !== id)
        throw gameNotFound();
      if (!relationship.accepted)
        await tx.coreFriendship.update({
          where: { id: key },
          data: { accepted: true },
        });
    }
  }
  return { id: other };
}
