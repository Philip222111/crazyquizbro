import {learning} from "./learning.js";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { Prisma, type UserRole } from "@prisma/client";
import { isLocale } from "@mindclash/shared";
import {
  trainingCreateSchema,
  trainingConfigSchema,
  type TrainingConfig,
} from "@mindclash/shared/training";
import { acceptAnswer } from "./answer.js";
import {
  activeMemberships,
  createMatch,
  matchLimit,
  preparePrivateDuel,
} from "./creation.js";
import { trainingStatistics } from "./training-statistics.js";
import {
  gameAnswerSchema,
  gameCommandSchema,
  gameCreateSchema,
  gameLimits,
  pyramidRules,
  type GameAck,
  type ReportReason,
  type GameAnswer,
  type GameCreate,
} from "@mindclash/shared/game";
import { lockUser } from "../auth/sessions.js";
import type { PrismaService } from "../database/prisma.service.js";
import { ApiException } from "../common/errors.js";
import { moveMatch, roundIsOpen, stateConflict } from "./domain.js";
import {
  abortGame,
  advanceGame,
  beginGame,
  resolveAfterAnswer,
  startCreatedMatch,
} from "./lifecycle.js";
import { canUsePinnedQuestion, trainingAvailability } from "./questions.js";
import { releasedReview, reportQuestion } from "./review.js";
import { eventPage, snapshot, summary } from "./reads.js";
import {
  account,
  databaseClock,
  loadRound,
  lockMatch,
  ownParticipant,
  readMatch,
  gameNotFound,
  storedConfig,
  record,
  type EngineMode,
  type GameActor,
  type GameClock,
  type ManagedMatch,
  type Tx,
} from "./store.js";

type GameOperation = (tx: Tx, now: Date, role: UserRole) => Promise<GameAck>;
type MatchCommand = "join" | "ready" | "start" | "cancel";
const invalid = () => new ApiException("VALIDATION_FAILED", 400);

export class GameEngine {
  constructor(
    private readonly db: Pick<PrismaService, "db">,
    private readonly clock: GameClock = databaseClock,
    private readonly salt = () => randomBytes(24).toString("hex"),
    private readonly pickIndex: (max: number) => number = randomInt,
    private readonly modes: readonly EngineMode[] = ["REFERENCE", "TRAINING"],
  ) {}

  private modesFor(actor: GameActor) {
    return actor.user.guest
      ? this.modes.filter((mode) => mode === "TRAINING")
      : this.modes;
  }

  private ensureMode(mode: string, actor: GameActor) {
    if (!this.modesFor(actor).some((allowed) => allowed === mode))
      throw gameNotFound();
  }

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
        const role = await account(tx, actor, now, true);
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
    this.ensureMode("REFERENCE", actor);
    const parsed = gameCreateSchema.safeParse(input);
    if (!parsed.success) throw invalid();
    const { requestId, config, invitees } = parsed.data;
    const { scoringStrategy, ...legacyConfig } = config;
    const fingerprintConfig =
      scoringStrategy === "STANDARD" ? legacyConfig : config;
    if (invitees.includes(actor.user.id)) throw invalid();
    return this.command(
      actor,
      requestId,
      ["create", fingerprintConfig, invitees],
      (tx, now) =>
        createMatch(
          tx,
          now,
          actor.user.id,
          config,
          invitees,
          this.salt(),
          this.pickIndex,
        ),
    );
  }

  createTraining(actor: GameActor, input: unknown) {
    this.ensureMode("TRAINING", actor);
    const parsed = trainingCreateSchema.safeParse(input);
    if (!parsed.success) throw invalid();
    const { requestId, config } = parsed.data;
    return this.command(actor, requestId, ["training", config], (tx, now) =>
      this.createTrainingMatch(tx, now, actor.user.id, config),
    );
  }

  private async createTrainingMatch(
    tx: Tx,
    now: Date,
    owner: string,
    config: TrainingConfig,
    excludeMatch?: string,
  ) {
    const match = await createMatch(
      tx,
      now,
      owner,
      config,
      [],
      this.salt(),
      this.pickIndex,
      undefined,
      undefined,
      excludeMatch,
    );
    return config.autoStart
      ? startCreatedMatch(
          tx,
          await readMatch(tx, match.matchId, ["TRAINING"]),
          now,
        )
      : match;
  }

  practice(
    actor: GameActor,
    previousId: string,
    requestId: string,
    topicId: string,
  ) {
    this.ensureMode("TRAINING", actor);
    return this.command(
      actor,
      requestId,
      ["practice", previousId, topicId],
      async (tx, now) => {
        const previous = await readMatch(tx, previousId, this.modesFor(actor));
        const own = await ownParticipant(tx, previousId, actor.user.id);
        if (previous.gamePhase !== "COMPLETED" || own.gamePhase !== "FINISHED")
          throw stateConflict();
        const review = await releasedReview(tx, previous, own.id, now);
        const mistakes = review.filter((item) => item.outcome !== "CORRECT");
        const entry = mistakes.find((item) => item.topic.id === topicId);
        if (!entry || mistakes.length < 2) throw stateConflict();
        const config = trainingConfigSchema.parse({
          trainingMode: "SOLO_STANDARD",
          language: entry.language,
          rootIds: [topicId],
          questionCount: 5,
          autoStart: true,
        });
        return this.createTrainingMatch(
          tx,
          now,
          actor.user.id,
          config,
          previousId,
        );
      },
    );
  }

  repeatTraining(actor: GameActor, previousId: string, requestId: string) {
    this.ensureMode("TRAINING", actor);
    return this.command(
      actor,
      requestId,
      ["training-repeat", previousId],
      async (tx, now) => {
        const previous = await readMatch(tx, previousId, ["TRAINING"]);
        if (previous.creatorId !== actor.user.id) throw gameNotFound();
        if (previous.gamePhase !== "COMPLETED") throw stateConflict();
        const config = storedConfig(previous);
        if (config.mode !== "TRAINING") throw gameNotFound();
        if (!config.language) {
          const [pinned] = await tx.$queryRaw<{ language: string | null }[]>`
            SELECT split_part(lower(mq.snapshot->>'language'),'-',1) AS language
            FROM "MatchQuestion" mq JOIN "MatchRound" r ON r.id=mq."roundId"
            WHERE mq."matchId"=${previous.id}::uuid ORDER BY r.number,mq.position LIMIT 1`;
          if (isLocale(pinned?.language)) config.language = pinned.language;
        }
        return this.createTrainingMatch(tx, now, actor.user.id, config);
      },
    );
  }

  trainingAvailability(actor: GameActor, input: unknown) {
    this.ensureMode("TRAINING", actor);
    const config = trainingConfigSchema.safeParse(input);
    if (!config.success) throw invalid();
    return this.read(actor, (tx, now) =>
      trainingAvailability(tx, config.data, now, actor.user.id),
    );
  }

  learning(actor: GameActor) {
    this.ensureMode("TRAINING",actor);
    return this.read(actor,(tx,now)=>learning(tx,actor.user.id,now));
  }

  statistics(actor: GameActor) {
    this.ensureMode("TRAINING", actor);
    return this.read(actor, (tx) => trainingStatistics(tx, actor.user.id));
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
        this.ensureMode(match.mode, actor);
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
          if (
            match.mode !== "TRAINING" &&
            match.gameRound > 0 &&
            participants > 1
          )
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
          const config = storedConfig(match);
          const belowMinimum =
            config.mode === "UNRANKED" &&
            config.lobby &&
            (await tx.matchParticipant.count({ where: { matchId } })) <
              config.capacity;
          if (
            !outstanding &&
            !belowMinimum &&
            config.mode === "UNRANKED" &&
            config.lobby
          )
            await preparePrivateDuel(
              tx,
              matchId,
              match.creatorId,
              config,
              now,
              this.salt(),
              this.pickIndex,
            );
          return outstanding || belowMinimum || config.mode === "PYRAMID"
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
        const config = storedConfig(match);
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
        if (config.mode === "PYRAMID") {
          if (
            (await tx.matchParticipant.count({ where: { matchId } })) <
            pyramidRules.minPlayers
          )
            throw stateConflict();
          return startCreatedMatch(tx, match, now);
        }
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
        this.ensureMode(match.mode, actor);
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
        await acceptAnswer(tx, match, own, round, optionId, now);
        return resolveAfterAnswer(tx, match, round, now);
      },
    );
  }

  get(actor: GameActor, matchId: string) {
    return this.read(actor, (tx, now) =>
      snapshot(tx, matchId, actor.user.id, now, this.modesFor(actor)),
    );
  }
  result(actor: GameActor, matchId: string) {
    return this.read(actor, (tx, now) =>
      summary(tx, matchId, actor.user.id, now, this.modesFor(actor)),
    );
  }
  report(
    actor: GameActor,
    matchId: string,
    number: number,
    reason: ReportReason,
  ) {
    return this.db.db.$transaction(async (tx) => {
      // Serialise retries and account changes, including erasure.
      await lockUser(tx, actor.user.id);
      const now = await this.clock(tx);
      await account(tx, actor, now, true);
      const match = await readMatch(tx, matchId, this.modesFor(actor));
      const own = await ownParticipant(tx, matchId, actor.user.id);
      if (match.gamePhase !== "COMPLETED" || own.gamePhase !== "FINISHED")
        throw stateConflict();
      return reportQuestion(
        tx,
        match,
        own.id,
        actor.user.id,
        now,
        number,
        reason,
      );
    });
  }
  events(actor: GameActor, matchId: string, after: number) {
    return this.read(actor, (tx) =>
      eventPage(tx, matchId, actor.user.id, after, this.modesFor(actor)),
    );
  }
  private read<T>(actor: GameActor, action: (tx: Tx, now: Date) => Promise<T>) {
    return this.db.db.$transaction(
      async (tx) => {
        const now = await this.clock(tx);
        await account(tx, actor, now, true);
        return action(tx, now);
      },
      { isolationLevel: "RepeatableRead" },
    );
  }

  async advanceDue(onTransition: (ack: GameAck) => void = () => {}) {
    if (!this.modes.length) return 0;
    const ids = await this.db.db.$transaction(async (tx) => {
      const now = await this.clock(tx);
      return tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM "Match" WHERE mode IN (${Prisma.join(this.modes)}) AND "gamePhase" IS NOT NULL AND "gameDueAt" <= ${now}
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
