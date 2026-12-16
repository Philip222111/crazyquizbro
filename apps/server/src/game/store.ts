import { verifiedSessionRole } from "../auth/factor-session.js";
import { randomUUID } from "node:crypto";
import { Prisma, type Match } from "@prisma/client";
import {
  gameConfigSchema,
  onlineGameConfigSchema,
  pyramidGameConfigSchema,
  type PyramidGameConfig,
  type OnlineGameConfig,
  type GameEventType,
  type MatchPhase,
} from "@mindclash/shared/game";
import { trainingConfigSchema } from "@mindclash/shared/training";
import { idleFor, type Identity } from "../auth/sessions.js";
import type { GameConfig } from "@mindclash/shared/game";
import type { TrainingConfig } from "@mindclash/shared/training";
import { ApiException } from "../common/errors.js";
import { stateConflict } from "./domain.js";

export type Tx = Prisma.TransactionClient;
export type GameActor = {
  sessionId: string;
  user: Pick<Identity["user"], "id" | "guest">;
};
export type GameClock = (tx: Tx) => Promise<Date>;
export const databaseClock: GameClock = async (tx) => {
  const [row] = await tx.$queryRaw<{ now: Date }[]>`
    SELECT date_trunc('milliseconds', clock_timestamp()) AS now`;
  if (!row) throw new Error("Database clock is unavailable");
  return row.now;
};
export type ManagedMatch = Match & { gamePhase: MatchPhase; creatorId: string };
export const gameNotFound = () => new ApiException("GAME_NOT_FOUND", 404);
const managed = (match: Match | null): match is ManagedMatch =>
  match !== null && match.gamePhase !== null && match.creatorId !== null;

export type EngineConfig =
  GameConfig | TrainingConfig | OnlineGameConfig | PyramidGameConfig;
export type EngineMode = EngineConfig["mode"];
export async function readMatch(
  tx: Tx,
  id: string,
  modes?: readonly EngineMode[],
) {
  const match = await tx.match.findUnique({ where: { id } });
  if (!managed(match) || (modes && !modes.some((mode) => mode === match.mode)))
    throw gameNotFound();
  return match;
}
export async function lockMatch(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT id FROM "Match" WHERE id = ${id}::uuid FOR UPDATE`;
  return readMatch(tx, id);
}
export function ownParticipant(tx: Tx, matchId: string, userId: string) {
  return tx.matchParticipant
    .findUnique({ where: { matchId_playerId: { matchId, playerId: userId } } })
    .then((participant) => {
      if (!participant?.gamePhase) throw gameNotFound();
      return participant;
    });
}
const gameSessionFields = {
  id: true,
  userId: true,
  verifiedRole: true,
  factorVerifiedAt: true,
  lastSeenAt: true,
  user: {
    select: { status: true, emailVerified: true, role: true, guest: true },
  },
} as const;
type GameSession = Prisma.AuthenticationSessionGetPayload<{
  select: typeof gameSessionFields;
}>;
function validSession(
  session: GameSession,
  actor: GameActor,
  now: Date,
  allowGuest: boolean,
) {
  return (
    session.userId === actor.user.id &&
    session.user.status === "ACTIVE" &&
    session.user.guest === Boolean(actor.user.guest) &&
    (session.user.emailVerified ||
      (session.user.guest &&
        allowGuest &&
        +session.lastSeenAt + idleFor(false) > +now))
  );
}
const controlState = (tx: Tx) =>
  tx.platformControl.findUnique({
    where: { id: 1 },
    select: { maintenance: true },
  });

export async function account(
  tx: Tx,
  actor: GameActor,
  now: Date,
  allowGuest = false,
) {
  const [session, control] = await Promise.all([
    tx.authenticationSession.findFirst({
      where: {
        id: actor.sessionId,
        userId: actor.user.id,
        expiresAt: { gt: now },
      },
      select: gameSessionFields,
    }),
    controlState(tx),
  ]);
  if (!session || !validSession(session, actor, now, allowGuest))
    throw new ApiException("UNAUTHENTICATED", 401);
  if (control?.maintenance) throw new ApiException("SERVICE_UNAVAILABLE", 503);
  return session.user.role === verifiedSessionRole(session)
    ? session.user.role
    : "PLAYER";
}

// Check the same account constraints as account(), once per read transaction.
// Stream viewers have no privileged actions and guest sessions are disallowed.
export async function verifiedViewers(tx: Tx, actors: GameActor[], now: Date) {
  const [sessions, control] = await Promise.all([
    tx.authenticationSession.findMany({
      where: {
        id: { in: actors.map((actor) => actor.sessionId) },
        expiresAt: { gt: now },
      },
      select: gameSessionFields,
    }),
    controlState(tx),
  ]);
  if (control?.maintenance) throw new ApiException("SERVICE_UNAVAILABLE", 503);
  const bySession = new Map(sessions.map((session) => [session.id, session]));
  return actors.filter((actor) => {
    const session = bySession.get(actor.sessionId);
    return session && validSession(session, actor, now, false);
  });
}
export function storedConfig(match: ManagedMatch) {
  switch (match.mode) {
    case "TRAINING":
      return trainingConfigSchema.parse(match.gameConfig);
    case "RANKED":
    case "UNRANKED":
      return onlineGameConfigSchema.parse(match.gameConfig);
    case "PYRAMID":
      return pyramidGameConfigSchema.parse(match.gameConfig);
    default:
      return gameConfigSchema.parse(match.gameConfig);
  }
}
export type Round = NonNullable<Awaited<ReturnType<typeof loadRound>>>;
export function loadRound(tx: Tx, matchId: string, number: number) {
  return tx.matchRound.findUnique({
    where: { matchId_number: { matchId, number } },
    include: { questions: { orderBy: { position: "asc" }, take: 1 } },
  });
}
export const plus = (time: Date, ms: number) => new Date(time.valueOf() + ms);
export type StateEvent = {
  type: GameEventType;
  roundId?: string;
  participantId?: string;
};
type MatchChange = Pick<
  Prisma.MatchUpdateManyMutationInput,
  | "status"
  | "gamePhase"
  | "gameDueAt"
  | "gameRound"
  | "startedAt"
  | "endedAt"
  | "gameEndReason"
  | "gameDurationMs"
>;
export async function record(
  tx: Tx,
  match: ManagedMatch,
  now: Date,
  changes: MatchChange,
  events: StateEvent[],
) {
  const version = match.gameVersion + events.length;
  const updated = await tx.match.updateMany({
    where: { id: match.id, gameVersion: match.gameVersion },
    data: { ...changes, gameVersion: version },
  });
  if (updated.count !== 1) throw stateConflict();
  await tx.gameEvent.createMany({
    data: events.map(({ type, roundId, participantId }, index) => ({
      id: randomUUID(),
      matchId: match.id,
      roundId,
      participantId,
      type,
      at: now,
      version: match.gameVersion + index + 1,
    })),
  });
  return { matchId: match.id, version };
}
