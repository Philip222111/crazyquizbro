import { randomBytes, randomUUID } from "node:crypto";
import { grantCoins, lobbyOutfits } from "./shop.js";
import { Injectable } from "@nestjs/common";
import type { QuizshowRoom, QuizshowSeat } from "@prisma/client";
import {
  asLocale,
  profileCatalog,
  profileDefaults,
  type Locale,
} from "@mindclash/shared";
import {
  defaultShowSettings,
  showPhases,
  type ShowAction,
  type ShowFrame,
  type ShowPhase,
  type ShowPlayer,
} from "@mindclash/shared/quizshow";
import { PrismaService } from "../database/prisma.service.js";
import { ApiException } from "../common/errors.js";
import { blockedPairs, requireFriend } from "./core-online.js";
import { lockMatchmaking } from "../database/matchmaking-lock.js";
import { questionHandlers, stateConflict } from "./domain.js";
import { pinShowLanguages } from "./quizshow-languages.js";
import { rememberShowFact } from "./question-history.js";
import { canUsePinnedQuestion, quizshowQuestions } from "./questions.js";
import {
  account,
  verifiedViewers,
  databaseClock,
  gameNotFound,
  type GameActor,
  type Tx,
} from "./store.js";
import {
  advanceShow,
  emptyPlayer,
  initialShow,
  nextShowDue,
  openShowRound,
  personalDeadline,
  playShowAction,
  roundQuestion,
  showStateSchema,
  type ShowState,
} from "./quizshow-state.js";

const lobbyMs = 60 * 60_000;
const offlineMs = 32_000;
const unavailable = () => new ApiException("FORBIDDEN", 403);
const roomPhase = (room: QuizshowRoom) =>
  showPhases.find((phase) => phase === room.phase)!;
const supportedAvatar = (avatar: string) =>
  profileCatalog.some(([id]) => id === avatar);

async function profileSeat(tx: Tx, userId: string) {
  const profile = await tx.playerProfile.findUniqueOrThrow({
    where: { userId },
    select: { displayName: true, avatarRef: true },
  });
  return {
    userId,
    name: profile.displayName.slice(0, 32),
    avatar: profile.avatarRef ?? profileDefaults.avatar,
  };
}

async function loadRoom(tx: Tx, id: string, lock = false) {
  if (lock)
    await tx.$queryRaw`SELECT id FROM "QuizshowRoom" WHERE id = ${id}::uuid FOR UPDATE`;
  const room = await tx.quizshowRoom.findUnique({
    where: { id },
    include: { seats: true },
  });
  if (!room) throw gameNotFound();
  return room;
}
type Room = Awaited<ReturnType<typeof loadRoom>>;

function participants(room: Room) {
  return room.seats.flatMap((s) => (!s.removed && s.userId ? [s.userId] : []));
}

function standings(room: Room, state: ShowState, now: number): ShowPlayer[] {
  return room.seats
    .filter((seat) => !seat.removed || state.players[seat.id])
    .map((seat) => {
      const player = state.players[seat.id] ?? emptyPlayer();
      return {
        id: seat.id,
        name: seat.name,
        avatar: seat.avatar,
        connected: !seat.removed && now - +seat.seenAt < offlineMs,
        submitted: !!state.turns[seat.id]?.option,
        status: player.status,
        reached: player.reached,
        secured: player.secured,
        correct: player.reached,
        averageMs: player.answers
          ? Math.round(player.elapsed / player.answers)
          : null,
        used: player.used,
      };
    })
    .sort(
      (a, b) =>
        b.secured - a.secured ||
        b.correct - a.correct ||
        (a.averageMs ?? Infinity) - (b.averageMs ?? Infinity),
    );
}

async function publicPlayers(
  tx: Tx,
  room: Room,
  state: ShowState,
  now: number,
) {
  const players = standings(room, state, now);
  if (room.phase === "LOBBY") {
    const outfits = await lobbyOutfits(tx, participants(room));
    for (const player of players) {
      const user = room.seats.find((s) => s.id === player.id)?.userId;
      player.host = player.id === room.hostSeat;
      player.outfit = user ? (outfits.get(user) ?? {}) : {};
    }
  }
  return players;
}

function frame(
  room: Room,
  state: ShowState,
  seat: QuizshowSeat,
  now: number,
  players: ShowPlayer[],
): ShowFrame {
  const phase = roomPhase(room);
  const turn = state.turns[seat.id];
  const question =
    phase === "QUESTION" || phase === "REVEAL"
      ? roundQuestion(state, seat.id)
      : null;
  const language = state.languages?.[seat.id] ?? room.language;
  const display =
    question && (state.translations?.[question.id]?.[language] ?? question);
  const deadline =
    phase === "QUESTION" ? personalDeadline(state, seat.id) : null;
  const correct =
    question && phase === "REVEAL"
      ? questionHandlers.MULTIPLE_CHOICE.correctOption(question)
      : null;
  return {
    schemaVersion: 1,
    id: room.id,
    code: room.code,
    host: room.hostSeat === seat.id,
    own: seat.id,
    version: room.version,
    serverTime: state.paused ?? now,
    phase,
    round: state.round,
    paused: state.paused !== null,
    settings: state.settings,
    players,
    question: display
      ? questionHandlers.MULTIPLE_CHOICE.project(display)
      : null,
    timer:
      deadline === null ? null : { deadline, total: deadline - state.opened },
    submitted: turn?.option ?? null,
    hidden: turn?.hidden ?? [],
    audience: turn?.audience ?? null,
    reveal:
      correct && display
        ? {
            correct,
            explanation: display.explanation,
            language: asLocale(language),
            ownCorrect: turn?.option ? turn.option === correct : null,
          }
        : null,
    failure: state.failure,
  };
}

function own(room: Room, actor: GameActor) {
  const seat = room.seats.find(
    (entry) => !entry.removed && entry.userId === actor.user.id,
  );
  if (!seat) throw gameNotFound();
  return seat;
}

@Injectable()
export class QuizshowService {
  constructor(private readonly prisma: PrismaService) {}

  create(
    actor: GameActor,
    requestId: string,
    language?: Locale,
    isPublic = false,
  ) {
    return this.prisma.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${actor.user.id}::uuid FOR UPDATE`;
      const now = await databaseClock(tx);
      await account(tx, actor, now);
      const existing = await tx.quizshowRoom.findUnique({
        where: { id: requestId },
        include: { seats: true },
      });
      if (existing) {
        if (existing.hostSeat !== own(existing, actor).id) throw unavailable();
        if (language && existing.language !== language)
          throw new ApiException("GAME_REQUEST_CONFLICT", 409);
        return { roomId: existing.id };
      }
      const current = await tx.quizshowSeat.findMany({
        where: {
          userId: actor.user.id,
          removed: false,
          room: {
            phase: { in: ["LOBBY", "QUESTION", "REVEAL"] },
            expiresAt: { gt: now },
          },
        },
        include: { room: { select: { hostSeat: true } } },
      });
      if (current.filter((seat) => seat.id === seat.room.hostSeat).length >= 3)
        throw new ApiException("GAME_LIMIT_REACHED", 409);
      const hostSeat = randomUUID();
      const player = await profileSeat(tx, actor.user.id);
      const settings = language
        ? undefined
        : await tx.userSettings.findUnique({
            where: { userId: actor.user.id },
            select: { language: true },
          });
      const room = await tx.quizshowRoom.create({
        data: {
          id: requestId,
          code: randomBytes(5).toString("hex").toUpperCase(),
          hostSeat,
          language:
            language ??
            asLocale(settings?.language.toLowerCase().split("-")[0]),
          phase: "LOBBY",
          expiresAt: new Date(+now + lobbyMs),
          public: isPublic,
          state: initialShow({ ...defaultShowSettings, public: isPublic }),
          seats: { create: { ...player, id: hostSeat, seenAt: now } },
        },
      });
      return { roomId: room.id };
    });
  }

  join(actor: GameActor, target: { code: string } | { id: string }) {
    return this.prisma.db.$transaction(async (tx) => {
      if ("id" in target) await lockMatchmaking(tx);
      const found = await tx.quizshowRoom.findUnique({
        where: target,
        select: { id: true },
      });
      if (!found) throw gameNotFound();
      const room = await loadRoom(tx, found.id, true);
      const now = await databaseClock(tx);
      await account(tx, actor, now);
      const existing = room.seats.find(
        ({ userId }) => userId === actor.user.id,
      );
      if (existing && !existing.removed) return { roomId: room.id };
      if (existing || room.phase !== "LOBBY" || room.expiresAt <= now)
        throw gameNotFound();
      if ("id" in target && !room.public) {
        const host = room.seats.find(
          (s) => s.id === room.hostSeat && !s.removed,
        )?.userId;
        const invite = await tx.quizshowInvite.findUnique({
          where: { roomId_userId: { roomId: room.id, userId: actor.user.id } },
        });
        if (!host || invite?.hostId !== host) throw gameNotFound();
        await requireFriend(tx, actor.user.id, host);
      }
      const states = showStateSchema.parse(room.state);
      const members = room.seats.filter(({ removed }) => !removed);
      if (members.length >= states.settings.capacity)
        throw new ApiException("GAME_LIMIT_REACHED", 409);
      if (
        (
          await blockedPairs(
            tx,
            [actor.user.id],
            members.flatMap(({ userId }) => (userId ? [userId] : [])),
          )
        ).size
      )
        throw gameNotFound();
      await tx.quizshowInvite.deleteMany({
        where:
          members.length + 1 >= states.settings.capacity
            ? { roomId: room.id }
            : { roomId: room.id, userId: actor.user.id },
      });
      await tx.quizshowSeat.create({
        data: {
          ...(await profileSeat(tx, actor.user.id)),
          roomId: room.id,
          seenAt: now,
        },
      });
      await tx.quizshowRoom.update({
        where: { id: room.id },
        data: { version: { increment: 1 } },
      });
      return { roomId: room.id };
    });
  }

  list(actor: GameActor) {
    return this.prisma.db.$transaction(async (tx) => {
      const now = await databaseClock(tx);
      await account(tx, actor, now);
      const [rooms, seat] = await Promise.all([
        tx.quizshowRoom.findMany({
          where: { phase: "LOBBY", public: true, expiresAt: { gt: now } },
          include: { seats: { where: { removed: false } } },
          orderBy: { expiresAt: "desc" },
          take: 30,
        }),
        tx.quizshowSeat.findFirst({
          where: {
            userId: actor.user.id,
            removed: false,
            room: {
              phase: { in: ["LOBBY", "QUESTION", "REVEAL"] },
              expiresAt: { gt: now },
            },
          },
          orderBy: [{ seenAt: "desc" }, { id: "asc" }],
        }),
      ]);
      const hostIds = rooms.flatMap((room) =>
        room.seats.flatMap(({ userId }) => (userId ? [userId] : [])),
      );
      const blocked = await blockedPairs(tx, [actor.user.id], hostIds);
      return {
        resume: seat?.roomId ?? null,
        rooms: rooms.flatMap((room) => {
          const host = room.seats.find(({ id }) => id === room.hostSeat);
          if (
            !host ||
            room.seats.some(
              ({ userId }) =>
                userId && blocked.has([actor.user.id, userId].sort().join(":")),
            )
          )
            return [];
          return [
            {
              id: room.id,
              host: host.name,
              players: room.seats.length,
              capacity: showStateSchema.parse(room.state).settings.capacity,
              language: room.language,
            },
          ];
        }),
      };
    });
  }

  async snapshot(actor: GameActor, id: string, touch = false) {
    const view = await this.prisma.db.$transaction(
      async (tx) => {
        const now = await databaseClock(tx);
        await account(tx, actor, now);
        const room = await loadRoom(tx, id);
        if (room.phase === "LOBBY" && room.expiresAt <= now)
          throw gameNotFound();
        const seat = own(room, actor);
        const state = showStateSchema.parse(room.state);
        return {
          frame: frame(
            room,
            state,
            seat,
            +now,
            await publicPlayers(tx, room, state, +now),
          ),
          seat,
          now,
        };
      },
      { isolationLevel: "RepeatableRead" },
    );
    if (touch && +view.now - +view.seat.seenAt >= 10_000) {
      await this.prisma.db.quizshowSeat.updateMany({
        where: {
          id: view.seat.id,
          removed: false,
          userId: actor.user.id,
          seenAt: { lte: new Date(+view.now - 10_000) },
        },
        data: { seenAt: view.now },
      });
      const self = view.frame.players.find(({ id }) => id === view.seat.id);
      if (self) self.connected = true;
    }
    return view.frame;
  }

  // One consistent room read per SSE tick. Authorization and private projections
  // remain per connection, including multiple sessions of the same account.
  async streamFrames(actors: GameActor[], id: string) {
    const { views, touches, now } = await this.prisma.db.$transaction(
      async (tx) => {
        const now = await databaseClock(tx);
        const room = await loadRoom(tx, id);
        if (room.phase === "LOBBY" && room.expiresAt <= now)
          throw gameNotFound();
        const state = showStateSchema.parse(room.state);
        const seats = new Map<GameActor, QuizshowSeat>();
        const touches = new Map<string, string>();
        for (const actor of await verifiedViewers(tx, actors, now)) {
          const seat = room.seats.find(
            (entry) => !entry.removed && entry.userId === actor.user.id,
          );
          if (!seat) continue;
          seats.set(actor, seat);
          if (+now - +seat.seenAt >= 10_000) {
            touches.set(seat.id, actor.user.id);
            seat.seenAt = now;
          }
        }
        const players = await publicPlayers(tx, room, state, +now);
        const views = new Map<GameActor, ShowFrame>();
        for (const [actor, seat] of seats)
          views.set(actor, frame(room, state, seat, +now, players));
        return { views, touches, now };
      },
      { isolationLevel: "RepeatableRead" },
    );
    if (touches.size)
      await this.prisma.db.quizshowSeat.updateMany({
        where: {
          removed: false,
          seenAt: { lte: new Date(+now - 10_000) },
          OR: [...touches].map(([id, userId]) => ({ id, userId })),
        },
        data: { seenAt: now },
      });
    return views;
  }

  change(actor: GameActor, id: string, action: ShowAction) {
    return this.prisma.db.$transaction(
      async (tx) => {
        const room = await loadRoom(tx, id, true);
        const now = await databaseClock(tx);
        await account(tx, actor, now);
        const seat = own(room, actor);
        let phase = roomPhase(room);
        let state = showStateSchema.parse(room.state);
        if (phase === "LOBBY" && room.expiresAt <= now) throw gameNotFound();
        switch (action.kind) {
          case "identity":
            if (phase !== "LOBBY") throw stateConflict();
            if (!supportedAvatar(action.avatar))
              throw new ApiException("VALIDATION_FAILED", 400);
            await tx.quizshowSeat.update({
              where: { id: seat.id },
              data: { name: action.name, avatar: action.avatar, seenAt: now },
            });
            break;
          case "answer":
          case "joker":
          case "bank":
            phase = await this.checkRound(tx, state, phase, now);
            if (phase !== "CANCELLED") {
              playShowAction(state, phase, seat.id, action, +now);
              if (action.kind === "joker" && action.joker === "swap") {
                const entry = state.questions[state.round - 1]!;
                await rememberShowFact(
                  tx,
                  [actor.user.id],
                  entry.spareFact ?? entry.spare!.id,
                  now,
                );
              }
            }
            break;
          default:
            if (room.hostSeat !== seat.id) throw unavailable();
            if (action.kind === "settings") {
              if (
                phase !== "LOBBY" ||
                room.seats.filter(({ removed }) => !removed).length >
                  action.settings.capacity
              )
                throw stateConflict();
              state.settings = action.settings;
              if (participants(room).length >= state.settings.capacity)
                await tx.quizshowInvite.deleteMany({ where: { roomId: id } });
            } else if (action.kind === "start") {
              if (phase !== "LOBBY") throw stateConflict();
              await tx.quizshowInvite.deleteMany({ where: { roomId: id } });
              state.questions = await quizshowQuestions(
                tx,
                state.settings,
                asLocale(room.language),
                now,
                state.recent,
                participants(room),
              );
              await pinShowLanguages(tx, state, room.seats, room.language, now);
              state.run++;
              state.players = Object.fromEntries(
                room.seats
                  .filter(({ removed }) => !removed)
                  .map(({ id }) => [id, emptyPlayer()]),
              );
              phase = openShowRound(state, +now);
            } else if (action.kind === "rematch") {
              if (phase !== "RESULTS" && phase !== "CANCELLED")
                throw stateConflict();
              state = initialShow(state.settings, state.run, state.recent);
              phase = "LOBBY";
            } else if (action.kind === "kick") {
              if (
                phase === "RESULTS" ||
                phase === "CANCELLED" ||
                action.seat === room.hostSeat ||
                !room.seats.some(
                  ({ id, removed }) => id === action.seat && !removed,
                )
              )
                throw stateConflict();
              await tx.quizshowSeat.update({
                where: { id: action.seat },
                data: { removed: true },
              });
              const kicked = state.players[action.seat];
              if (kicked?.status === "ACTIVE") kicked.status = "OUT";
            } else {
              if (phase !== "QUESTION" && phase !== "REVEAL")
                throw stateConflict();
              if (action.kind === "pause" && state.paused === null)
                state.paused = +now;
              else if (action.kind === "resume" && state.paused !== null) {
                const duration = +now - state.paused;
                state.opened += duration;
                if (state.revealAt !== null) state.revealAt += duration;
                state.paused = null;
              } else throw stateConflict();
            }
        }
        await this.advance(tx, room, state, phase, now);
        const updated = await loadRoom(tx, id);
        return frame(
          updated,
          state,
          own(updated, actor),
          +now,
          await publicPlayers(tx, updated, state, +now),
        );
      },
      { timeout: 12_000 },
    );
  }

  private async checkRound(
    tx: Tx,
    state: ShowState,
    phase: ShowPhase,
    now: Date,
  ): Promise<ShowPhase> {
    if (phase !== "QUESTION") return phase;
    const current = state.questions[state.round - 1]!;
    const slots = [current.primary, current.spare];
    const pinned = slots.flatMap((slot) =>
      slot ? [slot, ...Object.values(state.translations?.[slot.id] ?? {})] : [],
    );
    for (const question of pinned) {
      if (
        !(await canUsePinnedQuestion(
          tx,
          { questionId: question.id, snapshot: question },
          now,
          true,
        ))
      ) {
        state.failure = "CONTENT_WITHDRAWN";
        return "CANCELLED";
      }
    }
    return phase;
  }

  private async advance(
    tx: Tx,
    room: Room,
    state: ShowState,
    phase: ShowPhase,
    now: Date,
  ) {
    for (const seat of room.seats) {
      const player = state.players[seat.id];
      if (seat.removed && player?.status === "ACTIVE") player.status = "OUT";
    }
    const previousRound = state.round;
    phase = advanceShow(
      state,
      await this.checkRound(tx, state, phase, now),
      +now,
    );
    if (state.round !== previousRound)
      phase = await this.checkRound(tx, state, phase, now);
    if (
      phase === "QUESTION" &&
      (room.phase === "LOBBY" || previousRound !== state.round)
    ) {
      const entry = state.questions[state.round - 1]!;
      await rememberShowFact(
        tx,
        participants(room),
        entry.primaryFact ?? entry.primary.id,
        now,
      );
    }
    if (phase === "RESULTS" && room.phase !== phase) {
      const rows = standings(room, state, +now).map(
        ({ id, reached, secured, correct, averageMs, status, used }) => ({
          id,
          reached,
          secured,
          correct,
          averageMs,
          status,
          used,
        }),
      );
      await grantCoins(
        tx,
        "show:" + room.id + ":" + state.run,
        rows.map((row) => ({
          userId: room.seats.find((seat) => seat.id === row.id)?.userId ?? null,
          correct: row.correct,
          incorrect: 0,
        })),
      );
      await tx.quizshowResult.create({
        data: {
          roomId: room.id,
          run: state.run,
          endedAt: now,
          standings: rows,
        },
      });
    }
    const due = nextShowDue(state, phase, +now);
    await tx.quizshowRoom.update({
      where: { id: room.id },
      data: {
        phase,
        state,
        public: state.settings.public,
        version: { increment: 1 },
        expiresAt: new Date(+now + (phase === "LOBBY" ? lobbyMs : 6 * lobbyMs)),
        dueAt: due === null ? null : new Date(due),
      },
    });
    return phase;
  }

  async advanceDue(override?: Date) {
    const now = override ?? new Date();
    const due = await this.prisma.db.quizshowRoom.findMany({
      where: { dueAt: { lte: now } },
      orderBy: { dueAt: "asc" },
      take: 16,
      select: { id: true },
    });
    for (const { id } of due)
      await this.prisma.db.$transaction(async (tx) => {
        const room = await loadRoom(tx, id, true);
        const time = override ?? (await databaseClock(tx));
        if (room.dueAt && room.dueAt <= time) {
          const state = showStateSchema.parse(room.state);
          const phase = await this.checkRound(tx, state, roomPhase(room), time);
          await this.advance(tx, room, state, phase, time);
        }
      });
  }
}
