import type {
  CoreFriend,
  LobbyFriend,
  LobbyKind,
} from "@mindclash/shared/game";
import {
  activePlayer,
  blockedPairs,
  requireFriend,
} from "./online-membership.js";
import { addFriendDetails } from "./friend-details.js";
import { showStateSchema } from "./quizshow-state.js";
import {
  gameNotFound,
  lockMatch,
  readMatch,
  storedConfig,
  type Tx,
} from "./store.js";

// Membership and free seats must be checked again under the same lock as a join.
async function lobby(
  tx: Tx,
  now: Date,
  host: string,
  kind: LobbyKind,
  id: string,
  lock: boolean,
) {
  if (kind === "show") {
    if (lock)
      await tx.$queryRaw`SELECT id FROM "QuizshowRoom" WHERE id = ${id}::uuid FOR UPDATE`;
    const room = await tx.quizshowRoom.findUnique({
      where: { id },
      include: { seats: true, invites: { select: { userId: true } } },
    });
    if (
      !room ||
      room.phase !== "LOBBY" ||
      room.expiresAt <= now ||
      !room.seats.some(
        (s) => s.id === room.hostSeat && s.userId === host && !s.removed,
      )
    )
      throw gameNotFound();
    const active = room.seats.filter((s) => !s.removed);
    if (active.length >= showStateSchema.parse(room.state).settings.capacity)
      throw gameNotFound();
    return {
      members: active.flatMap((s) => (s.userId ? [s.userId] : [])),
      excluded: room.seats.flatMap((s) => (s.userId ? [s.userId] : [])),
      invites: room.invites,
    };
  }

  const match = lock ? await lockMatch(tx, id) : await readMatch(tx, id);
  if (
    match.creatorId !== host ||
    match.gamePhase !== "WAITING_FOR_PLAYERS" ||
    !match.gameDueAt ||
    match.gameDueAt <= now
  )
    throw gameNotFound();
  const found = await tx.coreLobby.findUnique({
    where: { matchId: id },
    select: { invites: { select: { userId: true } } },
  });
  if (!found) throw gameNotFound();
  const config = storedConfig(match);
  const people = await tx.matchParticipant.findMany({
    where: { matchId: id },
    select: { playerId: true },
  });
  if (
    (config.mode !== "UNRANKED" && config.mode !== "PYRAMID") ||
    !config.lobby ||
    people.length >= config.capacity
  )
    throw gameNotFound();
  const members = people.flatMap((p) => (p.playerId ? [p.playerId] : []));
  return { members, excluded: members, invites: found.invites };
}

export async function listLobbyFriends(
  tx: Tx,
  now: Date,
  host: string,
  kind: LobbyKind,
  id: string,
): Promise<LobbyFriend[]> {
  const room = await lobby(tx, now, host, kind, id, false);
  const rows = await tx.user.findMany({
    where: {
      ...activePlayer,
      id: { notIn: room.excluded },
      OR: [
        { coreRequests: { some: { accepted: true, recipientId: host } } },
        { coreReceived: { some: { accepted: true, requesterId: host } } },
      ],
      coreBlocks: { none: { blockedId: { in: room.members } } },
      coreBlockedBy: { none: { userId: { in: room.members } } },
    },
    select: {
      id: true,
      username: true,
      profile: { select: { displayName: true } },
    },
    orderBy: { username: "asc" },
  });
  const friends: CoreFriend[] = rows.map(({ id, username, profile }) => ({
    id,
    username,
    displayName: profile?.displayName ?? username,
  }));
  await addFriendDetails(tx, friends, now);
  const pending = new Set(room.invites.map((i) => i.userId));
  return friends.map((friend) => ({
    ...friend,
    invited: pending.has(friend.id),
  }));
}

export async function sendLobbyInvite(
  tx: Tx,
  now: Date,
  host: string,
  kind: LobbyKind,
  id: string,
  userId: string,
) {
  const room = await lobby(tx, now, host, kind, id, true);
  await requireFriend(tx, host, userId);
  if (
    room.excluded.includes(userId) ||
    (await blockedPairs(tx, [userId], room.members)).size
  )
    throw gameNotFound();
  if (kind === "show") {
    await tx.quizshowInvite.upsert({
      where: { roomId_userId: { roomId: id, userId } },
      create: { roomId: id, userId, hostId: host },
      update: {},
    });
    return { roomId: id };
  }
  await tx.coreInvite.upsert({
    where: { matchId_userId: { matchId: id, userId } },
    create: { matchId: id, userId },
    update: {},
  });
  return { matchId: id };
}
