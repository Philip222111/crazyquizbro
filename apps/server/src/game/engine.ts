import { createHash, randomBytes, randomInt } from "node:crypto";
import type { UserRole } from "@prisma/client";
import {
  gameAnswerSchema,
  gameCommandSchema,
  gameCreateSchema,
  gameLimits,
  type GameAck,
  type GameAnswer,
  type GameCreate,
} from "@mindclash/shared/game";
import { lockUser } from "../auth/sessions.js";
import type { PrismaService } from "../database/prisma.service.js";
import { ApiException } from "../common/errors.js";
import {
  gameRulesets,
  moveMatch,
  questionHandlers,
  roundIsOpen,
  stateConflict,
} from "./domain.js";
import { abortGame, advanceGame, beginGame } from "./lifecycle.js";
import { canUsePinnedQuestion, selectGameQuestions } from "./questions.js";
import { currentScoringVersion } from "./scoring/rules.js";
import { eventPage, snapshot, summary } from "./reads.js";
import {
  account,
  databaseClock,
  loadRound,
  lockMatch,
  ownParticipant,
  plus,
  record,
  type GameActor,
  type GameClock,
  type ManagedMatch,
  type Tx,
} from "./store.js";

type GameOperation = (tx: Tx, now: Date, role: UserRole) => Promise<GameAck>;
type MatchCommand = "join" | "ready" | "start" | "cancel";
const gameActive = {
  gamePhase: { not: null },
  gameDueAt: { not: null },
} as const;
const invalid = () => new ApiException("VALIDATION_FAILED", 400);
const matchLimit = () => new ApiException("GAME_LIMIT_REACHED", 409);

function activeMemberships(tx: Tx, playerId: string) {
  return tx.matchParticipant.count({
    where: { playerId, gamePhase: { not: "INVITED" }, match: gameActive },
  });
}

export class GameEngine {
  constructor(
    private readonly db: Pick<PrismaService, "db">,
    private readonly clock: GameClock = databaseClock,
    private readonly salt = () => randomBytes(24).toString("hex"),
    private readonly pickIndex: (max: number) => number = randomInt,
  ) {}

  private async command(
    actor: GameActor,
    requestId: string,
    fingerprint: unknown[],
    work: GameOperation,
  ) {
    const actorId = actor.user.id;
    const digest = createHash("sha256")
      .update(JSON.stringify(fingerprint))
      .digest("hex");
    return this.db.db.$transaction(
      async (tx) => {
        await lockUser(tx, actorId);
        const now = await this.clock(tx);
        const role = await account(tx, actor, now);
        const key = { actorId_requestId: { actorId, requestId } };
        const previous = await tx.gameCommand.findUnique({ where: key });
        if (previous) {
          if (previous.digest !== digest)
            throw new ApiException("GAME_REQUEST_CONFLICT", 409);
          return { matchId: previous.matchId, version: previous.version };
        }
        const result = await work(tx, now, role);
        await tx.gameCommand.create({
          data: { actorId, requestId, digest, ...result },
        });
        return result;
      },
      { timeout: 8000, maxWait: 1500 },
    );
  }

  create(actor: GameActor, input: GameCreate) {
    const parsed = gameCreateSchema.safeParse(input);
    if (!parsed.success) throw invalid();
    const { requestId, config, invitees } = parsed.data;
    const { scoringStrategy, ...legacyConfig } = config;
    // Old reference commands did not encode the default scoring selector.
    const fingerprintConfig =
      scoringStrategy === "STANDARD" ? legacyConfig : config;
    const creatorId = actor.user.id;
    if (invitees.includes(creatorId)) throw invalid();
    const members = [creatorId, ...invitees];
    return this.command(
      actor,
      requestId,
      ["create", fingerprintConfig, invitees],
      async (tx, now) => {
        const [eligible, created, memberships] = await Promise.all([
          tx.playerProfile.count({
            where: {
              userId: { in: members },
              user: { status: "ACTIVE", emailVerified: true },
            },
          }),
          tx.match.count({ where: { creatorId, ...gameActive } }),
          activeMemberships(tx, creatorId),
        ]);
        if (eligible !== members.length) throw invalid();
        if (
          created >= gameLimits.activePerCreator ||
          memberships >= gameLimits.activePerParticipant
        )
          throw matchLimit();

        const questions = await selectGameQuestions(
          tx,
          config,
          now,
          this.salt(),
          this.pickIndex,
        );
        const match = await tx.match.create({
          data: {
            mode: config.mode,
            ruleVersion: gameRulesets[config.mode].version,
            createdAt: now,
            creatorId,
            gamePhase: "WAITING_FOR_PLAYERS",
            gameConfig: config,
            scoringVersion: currentScoringVersion(config.scoringStrategy),
            gameDueAt: plus(now, gameLimits.waitingMs),
            participants: {
              create: members.map((playerId) => ({
                playerId,
                gamePhase: playerId === creatorId ? "JOINED" : "INVITED",
                joinedAt: playerId === creatorId ? now : null,
              })),
            },
            rounds: {
              create: questions.map(
                (
                  { id, version, categoryId, difficulty, optionOrder },
                  index,
                ) => ({
                  number: index + 1,
                  categoryId,
                  gamePhase: "PENDING",
                  questions: {
                    create: [
                      {
                        questionId: id,
                        questionVersion: version,
                        difficulty,
                        optionOrder,
                        position: 0,
                        timeLimitMs: config.answerMs,
                        snapshot: {},
                      },
                    ],
                  },
                }),
              ),
            },
          },
        });
        return record(
          tx,
          { ...match, creatorId, gamePhase: "WAITING_FOR_PLAYERS" },
          now,
          {},
          [{ type: "MATCH_CREATED" }, { type: "PARTICIPANT_JOINED" }],
        );
      },
    );
  }

  change(
    actor: GameActor,
    matchId: string,
    kind: MatchCommand,
    requestId: string,
  ) {
    if (!gameCommandSchema.safeParse({ requestId }).success) throw invalid();
    return this.command(
      actor,
      requestId,
      [kind, matchId],
      async (tx, _now, role) => {
        const match = await lockMatch(tx, matchId);
        const now = await this.clock(tx);
        if (kind === "cancel" && role === "ADMIN") {
          const ack = await abortGame(
            tx,
            match,
            now,
            "ADMIN_CANCELLED",
            "CANCELLED",
          );
          await tx.adminAuditEvent.create({
            data: {
              actorId: actor.user.id,
              action: "game-cancel",
              resource: "game-match",
              resourceId: matchId,
              reason: "ADMIN_CANCELLED",
            },
          });
          return ack;
        }
        const own = await ownParticipant(tx, matchId, actor.user.id);
        if (!match.gameDueAt) throw stateConflict();
        if (kind === "cancel") {
          if (match.creatorId !== actor.user.id)
            throw new ApiException("FORBIDDEN", 403);
          const participants = await tx.matchParticipant.count({
            where: { matchId },
          });
          if (match.gameRound > 0 && participants > 1)
            throw new ApiException("FORBIDDEN", 403);
          return abortGame(tx, match, now, "HOST_CANCELLED", "CANCELLED");
        }

        if (
          match.gameDueAt <= now ||
          !["WAITING_FOR_PLAYERS", "READY"].includes(match.gamePhase)
        )
          throw stateConflict();
        if (kind === "join") {
          if (
            match.gamePhase !== "WAITING_FOR_PLAYERS" ||
            own.gamePhase !== "INVITED"
          )
            throw stateConflict();
          if (
            (await activeMemberships(tx, actor.user.id)) >=
            gameLimits.activePerParticipant
          )
            throw matchLimit();
          await tx.matchParticipant.update({
            where: { id: own.id },
            data: { gamePhase: "JOINED", joinedAt: now, lastSeenAt: now },
          });
          return record(tx, match, now, {}, [{ type: "PARTICIPANT_JOINED" }]);
        }
        if (kind === "ready") {
          if (
            match.gamePhase !== "WAITING_FOR_PLAYERS" ||
            own.gamePhase !== "JOINED"
          )
            throw stateConflict();
          await tx.matchParticipant.update({
            where: { id: own.id },
            data: { gamePhase: "READY", readyAt: now, lastSeenAt: now },
          });
          const outstanding = await tx.matchParticipant.count({
            where: { matchId, gamePhase: { not: "READY" } },
          });
          return outstanding
            ? record(tx, match, now, {}, [{ type: "PARTICIPANT_READY" }])
            : record(
                tx,
                match,
                now,
                { gamePhase: moveMatch(match.gamePhase, "READY") },
                [{ type: "PARTICIPANT_READY" }, { type: "MATCH_READY" }],
              );
        }
        if (match.creatorId !== actor.user.id)
          throw new ApiException("FORBIDDEN", 403);
        const unusable = await tx.matchParticipant.count({
          where: {
            matchId,
            OR: [
              { gamePhase: { not: "READY" } },
              { player: { user: { status: { not: "ACTIVE" } } } },
              { player: { user: { emailVerified: false } } },
            ],
          },
        });
        if (unusable) throw stateConflict();
        return beginGame(tx, match, now);
      },
    );
  }

  answer(
    actor: GameActor,
    matchId: string,
    roundId: string,
    input: GameAnswer,
  ) {
    const parsed = gameAnswerSchema.safeParse(input);
    if (!parsed.success) throw invalid();
    const { requestId, optionId } = parsed.data;
    return this.command(
      actor,
      requestId,
      ["answer", matchId, roundId, optionId],
      async (tx) => {
        const match = await lockMatch(tx, matchId);
        const own = await ownParticipant(tx, matchId, actor.user.id);
        const observedAt = await this.clock(tx);
        if (match.gamePhase !== "IN_PROGRESS" || own.gamePhase !== "ACTIVE")
          throw new ApiException("GAME_WINDOW_CLOSED", 409);
        const round = await loadRound(tx, matchId, match.gameRound);
        const question = round?.questions[0];
        if (
          !round ||
          round.id !== roundId ||
          round.gamePhase !== "QUESTION_ACTIVE" ||
          !question ||
          !round.startedAt ||
          !roundIsOpen(round.startedAt, round.deadlineAt, observedAt)
        )
          throw new ApiException("GAME_WINDOW_CLOSED", 409);
        if (!(await canUsePinnedQuestion(tx, question, observedAt, true)))
          throw new ApiException("GAME_WINDOW_CLOSED", 409);
        const now = await this.clock(tx);
        if (!roundIsOpen(round.startedAt, round.deadlineAt, now))
          throw new ApiException("GAME_WINDOW_CLOSED", 409);
        const rules = questionHandlers.MULTIPLE_CHOICE;
        if (!rules.valid(rules.parse.parse(question.snapshot), optionId))
          throw new ApiException("GAME_ANSWER_INVALID", 400);
        const key = {
          matchId,
          participantId: own.id,
          matchQuestionId: question.id,
          attempt: 1,
        };
        if (
          await tx.playerAnswer.findUnique({
            where: { matchId_participantId_matchQuestionId_attempt: key },
          })
        )
          throw new ApiException("GAME_ANSWER_SUBMITTED", 409);
        await tx.playerAnswer.create({
          data: {
            ...key,
            answer: { optionId },
            answeredAt: now,
            correct: null,
            gameOutcome: "PENDING",
            responseTimeMs: now.valueOf() - round.startedAt.valueOf(),
          },
        });
        await tx.matchParticipant.update({
          where: { id: own.id },
          data: { lastSeenAt: now },
        });
        return record(tx, match, now, {}, [
          { type: "ANSWER_ACCEPTED", roundId },
        ]);
      },
    );
  }

  get(actor: GameActor, matchId: string) {
    return this.read(actor, (tx, now) =>
      snapshot(tx, matchId, actor.user.id, now),
    );
  }
  result(actor: GameActor, matchId: string) {
    return this.read(actor, (tx) => summary(tx, matchId, actor.user.id));
  }
  events(actor: GameActor, matchId: string, after: number) {
    return this.read(actor, (tx) =>
      eventPage(tx, matchId, actor.user.id, after),
    );
  }
  private read<T>(actor: GameActor, action: (tx: Tx, now: Date) => Promise<T>) {
    return this.db.db.$transaction(
      async (tx) => {
        const now = await this.clock(tx);
        await account(tx, actor, now);
        return action(tx, now);
      },
      { isolationLevel: "RepeatableRead" },
    );
  }

  async advanceDue(onTransition: (ack: GameAck) => void = () => {}) {
    const ids = await this.db.db.$transaction(async (tx) => {
      const now = await this.clock(tx);
      return tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM "Match" WHERE "gamePhase" IS NOT NULL AND "gameDueAt" <= ${now}
        ORDER BY "gameDueAt", id LIMIT ${gameLimits.schedulerBatch}`;
    });
    let advancedCount = 0;
    const failures: unknown[] = [];
    for (const { id } of ids) {
      try {
        const advanced = await this.db.db.$transaction(async (tx) => {
          const now = await this.clock(tx);
          const [match] = await tx.$queryRaw<ManagedMatch[]>`
            SELECT * FROM "Match" WHERE id = ${id}::uuid AND "gamePhase" IS NOT NULL
              AND "gameDueAt" <= ${now} FOR UPDATE SKIP LOCKED`;
          return match ? advanceGame(tx, match, await this.clock(tx)) : null;
        });
        if (advanced) {
          advancedCount++;
          onTransition(advanced);
        }
      } catch (error) {
        failures.push(error);
      }
    }
    if (failures.length)
      throw new AggregateError(
        failures,
        "One or more game transitions must be retried",
      );
    return advancedCount;
  }
}
