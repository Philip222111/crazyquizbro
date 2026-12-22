import { profileExportSchema } from "../packages/shared/dist/responses.js";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { authEnvironment } from "./auth-fixture.mjs";
import { soloPresets } from "../packages/shared/dist/training.js";
import { profileRequest } from "./profile-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";
import {
  actorFor,
  clockFixture,
  editFixture,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";

const id = () => randomUUID();
const bot = (difficulty, personality = "ATLAS") => ({
  personality,
  difficulty,
});
test(
  "actual engine completes solo, three duels, arena, relaxed, timeout, recovery, cancellation, and repeat",
  { timeout: 140000 },
  async (t) => {
    const env = await authEnvironment(t);
    const db = env.database.db;
    const users = await editorialFixture(env);
    const child = await subcategory(db, users.category.id);
    for (const difficulty of ["EASY", "MEDIUM", "HARD", "EXPERT"])
      await publishFixture(db, users.editor, users.admin, child.id, {
        difficulty,
      });
    const clock = await clockFixture(env.database);
    // Keep the manually driven deadlines ahead of the HTTP fixture's live worker.
    clock.forward(120_000);
    const engine = clock.engine;
    const actor = await actorFor(db, users.editor.id);
    const outsider = await actorFor(db, users.player.id);
    const configuration = (trainingMode, bots = [], overrides = {}) => ({
      trainingMode,
      bots,
      questionCount: 2,
      categoryIds: [child.id],
      answerMs: 5000,
      preparationMs: 100,
      revealMs: 100,
      ...overrides,
    });
    const match = (matchId) =>
      db.match.findUniqueOrThrow({ where: { id: matchId } });
    async function next(matchId, worker = engine) {
      const value = await match(matchId);
      assert.ok(value.gameDueAt);
      clock.at(value.gameDueAt);
      await worker.advanceDue();
    }
    async function play(
      config,
      {
        timeout = false,
        delays = [],
        recover = false,
        cancel = false,
        existing,
        late = false,
      } = {},
    ) {
      const input = { requestId: id(), config };
      const created = existing ?? (await engine.createTraining(actor, input));
      const matchId = created.matchId;
      if (!existing)
        assert.deepEqual(await engine.createTraining(actor, input), created);
      await assert.rejects(engine.get(outsider, matchId), {
        message: "Der Match ist nicht verfügbar.",
      });
      assert.equal((await match(matchId)).ranked, false);
      assert.equal(
        await db.matchParticipant.count({
          where: { matchId, kind: "BOT", playerId: null },
        }),
        config.bots.length,
      );
      if (!config.autoStart) {
        await engine.change(actor, matchId, "ready", id());
        await engine.change(actor, matchId, "start", id());
      }
      for (const pinned of await getPinned(db, matchId)) {
        const intro = (await engine.get(actor, matchId)).round;
        assert.equal(intro.phase, "PREPARING");
        assert.equal(intro.id, pinned.roundId);
        assert.equal(intro.category.id, pinned.snapshot.categoryId);
        assert.equal(intro.category.rootSlug, users.category.slug);
        assert.equal(intro.question, null);
        assert.equal(intro.deadlineAt, null);
        assert.equal(intro.resolution, null);
        await next(matchId);
        const live = await engine.get(actor, matchId);
        assert.equal(live.round.phase, "QUESTION_ACTIVE");
        assert.deepEqual(live.round.category, intro.category);
        assert.equal(live.round.question.categoryId, intro.category.id);
        assert.equal(
          Date.parse(live.round.deadlineAt) - Date.parse(intro.opensAt),
          pinned.timeLimitMs,
        );
        assert.equal(live.round.resolution, null);
        assert.equal(live.scoring.round, null);
        const privateRows = await db.botTurn.findMany({
          where: { matchId, matchQuestionId: pinned.id },
        });
        assert.equal(privateRows.length, config.bots.length);
        if (recover && privateRows[0]) {
          const plan = privateRows[0];
          await assert.rejects(
            db.botTurn.update({
              where: {
                participantId_matchQuestionId: {
                  participantId: plan.participantId,
                  matchQuestionId: plan.matchQuestionId,
                },
              },
              data: {
                optionId: id(),
                fireAt: new Date(clock.timestamp() + 100),
              },
            }),
          );
        }
        assert.ok(
          !JSON.stringify(live).match(
            /botSpec|optionId|fireAt|handledAt|seed|isCorrect/,
          ),
        );
        if (cancel) {
          await engine.change(actor, matchId, "cancel", id());
          await engine.advanceDue();
          assert.equal((await match(matchId)).gamePhase, "CANCELLED");
          assert.equal(await db.playerAnswer.count({ where: { matchId } }), 0);
          assert.equal(await db.matchResult.count({ where: { matchId } }), 0);
          return matchId;
        }
        if (!timeout) {
          if (delays.length) clock.forward(delays.shift());
          const optionId = pinned.snapshot.options.find(
            ({ isCorrect }) => isCorrect,
          ).id;
          await engine.answer(actor, matchId, pinned.roundId, {
            requestId: id(),
            optionId,
          });
          assert.equal(
            (await engine.get(actor, matchId)).round.phase,
            "RESOLVED",
          );
          for (const plan of privateRows.filter(({ fireAt }) => !!fireAt)) {
            const simulated = await db.playerAnswer.findFirstOrThrow({
              where: {
                matchQuestionId: pinned.id,
                participantId: plan.participantId,
              },
            });
            assert.equal(simulated.answer.optionId, plan.optionId);
            assert.equal(
              simulated.responseTimeMs,
              +plan.fireAt - +new Date(live.round.opensAt),
            );
          }
        }
        for (let step = 0; step < 5; step++) {
          const now = await engine.get(actor, matchId);
          if (now.round.phase === "RESOLVED") break;
          if (recover) {
            const due = late
              ? now.round.deadlineAt
              : (await match(matchId)).gameDueAt;
            clock.at(due);
            const fresh = clock.newWorker();
            await Promise.all([
              engine.advanceDue(),
              fresh.advanceDue(),
              clock.newWorker().advanceDue(),
            ]);
          } else await next(matchId);
        }
        const released = await engine.get(actor, matchId);
        assert.equal(released.round.phase, "RESOLVED");
        assert.equal(
          released.round.resolution.outcome,
          timeout ? "TIMEOUT" : "CORRECT",
        );
        assert.ok(released.scoring.round);
        const after = await db.botTurn.findMany({
          where: { matchId, matchQuestionId: pinned.id },
        });
        if (late) assert.ok(after.every((turn) => turn.handledAt === null));
        const fixedPlans = (rows) =>
          rows
            .map(
              ({
                matchId,
                participantId,
                matchQuestionId,
                optionId,
                fireAt,
              }) => ({
                matchId,
                participantId,
                matchQuestionId,
                optionId,
                fireAt,
              }),
            )
            .sort((a, b) => a.participantId.localeCompare(b.participantId));
        assert.deepEqual(fixedPlans(after), fixedPlans(privateRows));
        await next(matchId);
      }
      await next(matchId);
      const result = await engine.result(actor, matchId);
      assert.equal(result.own.correct, timeout ? 0 : config.questionCount);
      assert.equal(result.own.timeout, timeout ? config.questionCount : 0);
      assert.equal(result.scoring.standings.length, config.bots.length + 1);
      assert.equal(
        await db.playerAnswer.count({ where: { matchId } }),
        config.questionCount * (config.bots.length + 1),
      );
      assert.equal(
        (await engine.events(actor, matchId, 0)).filter(
          (event) => event.type === "TRAINING_COMPLETED",
        ).length,
        1,
      );
      return matchId;
    }
    const solo = await play(configuration("SOLO_STANDARD"));
    for (const difficulty of ["ROOKIE", "COMPETITIVE", "MINDMASTER"])
      await play(configuration("BOT_DUEL", [bot(difficulty)]));
    await play(
      configuration("BOT_ARENA", [
        bot("MINDMASTER"),
        bot("CASUAL", "BYTE"),
        bot("COMPETITIVE", "NOVA"),
      ]),
      { recover: true },
    );
    await play(
      configuration("SOLO_RELAXED", [], {
        answerMs: 120000,
        revealMs: 8000,
        scoringStrategy: "PURE_ACCURACY",
      }),
    );
    await play(configuration("DIFFICULTY_TRAINING"), { timeout: true });
    await play(configuration("BOT_DUEL", [bot("CASUAL")]), {
      timeout: true,
      recover: true,
      late: true,
    });
    await play(configuration("BOT_DUEL", [bot("CASUAL")]), { cancel: true });
    const { ProfilesService } =
      await import("../apps/server/dist/profiles/profiles.service.js");
    const profiles = new ProfilesService(env.database);
    const exportAccount = (cookie) =>
      profileRequest(env.server, "me/export", { cookie });
    const ownResponse = await exportAccount(users.editor.cookie);
    assert.equal(ownResponse.status, 200);
    assert.equal(ownResponse.headers.get("cache-control"), "no-store");
    const ownExport = ownResponse.data;
    assert.deepEqual(profileExportSchema.parse(ownExport), ownExport);
    assert.equal(
      profileExportSchema.safeParse({ ...ownExport, version: 2 }).success,
      false,
    );
    assert.equal(
      profileExportSchema.safeParse({
        ...ownExport,
        activity: { ...ownExport.activity, sessions: [{}] },
      }).success,
      false,
    );
    const outsiderExport = await exportAccount(users.player.cookie);
    assert.equal(outsiderExport.status, 200);
    assert.deepEqual(outsiderExport.data.matches, []);
    const exportedSolo = ownExport.matches.find(
      ({ match }) => match.id === solo,
    );
    assert.equal(exportedSolo.answers.length, 2);
    assert.ok(
      exportedSolo.answers.every(
        (row) => row.scoreBreakdown?.total === row.points,
      ),
    );
    assert.equal(
      exportedSolo.results[0].scoreSummary.total,
      exportedSolo.score,
    );
    assert.ok(ownExport.trainingStatistics.matches > 0);
    assert.ok(
      exportedSolo.answers.every(
        (answer) => answer.correct && answer.answer.optionId,
      ),
    );
    assert.ok(ownExport.matches.every((entry) => entry.answers.length <= 2));
    assert.equal(ownExport.training.length, ownExport.matches.length);
    assert.doesNotMatch(
      JSON.stringify(ownExport),
      /botSpec|snapshot|isCorrect|tokenHash|passwordHash/,
    );
    const { quickTraining } =
      await import("../packages/shared/dist/training.js");
    const beforeRemoval = await engine.result(actor, solo);
    const withPreset = await profiles.update(actor, {
      revision: ownExport.account.revision,
      trainingPresets: [{ name: "Historischer Lauf", config: quickTraining }],
    });
    await profiles.update(actor, {
      revision: withPreset.revision,
      trainingPresets: [],
    });
    assert.deepEqual(await engine.result(actor, solo), beforeRemoval);
    const replay = await engine.repeatTraining(actor, solo, id());
    assert.notEqual(replay.matchId, solo);
    assert.equal(
      await db.playerAnswer.count({ where: { matchId: replay.matchId } }),
      0,
    );
    await play(configuration("SOLO_STANDARD"), { existing: replay });
    assert.equal((await engine.statistics(actor)).matches, 9);
    assert.equal((await engine.statistics(outsider)).matches, 0);
    assert.deepEqual(
      await engine.trainingAvailability(
        actor,
        { ...configuration("SOLO_STANDARD"), mode: "TRAINING" },
        actor.user.id,
      ),
      { available: 4, maximum: 4, canStart: true },
    );

    const fifth = await publishFixture(
      db,
      users.editor,
      users.admin,
      child.id,
      { difficulty: "EASY" },
    );
    for (const preset of Object.values(soloPresets)) {
      await play({
        questionCount: 5,
        bots: [],
        autoStart: true,
        categoryIds: [child.id],
        ...preset,
      });
    }
    const learning = await engine.learning(actor);
    assert.equal(learning.worlds.length, 1);
    assert.equal(learning.worlds[0].facts, 5);
    assert.equal(learning.worlds[0].mastered, false);
    assert.ok(learning.pace.some((p) => p.timeouts > 0));
    assert.deepEqual((await engine.learning(outsider)).worlds, []);
    assert.deepEqual(await engine.learning(actor), learning);
    assert.ok(!JSON.stringify(learning).includes("correctOption"));
    const due = {
      ...configuration("SOLO_STANDARD"),
      reviewMistakes: true,
      spacedReview: true,
    };
    assert.equal(
      (await engine.trainingAvailability(outsider, due)).available,
      0,
    );
    await db.authenticationSession.updateMany({
      where: { id: { in: [actor.sessionId, outsider.sessionId] } },
      data: { expiresAt: new Date(clock.timestamp() + 30 * 86400000) },
    });
    const pending = async () =>
      (await engine.trainingAvailability(actor, due)).available;
    assert.equal(await pending(), 0);
    await play(configuration("SOLO_STANDARD", [], { questionCount: 5 }), {
      timeout: true,
    });
    assert.equal(await pending(), 5);
    assert.equal(
      (await engine.trainingAvailability(actor, { ...due, language: "pt" }))
        .available,
      0,
    );
    for (const hours of [24, 72, 168]) {
      await play({ ...due, questionCount: 5 });
      assert.equal(await pending(), 0);
      clock.forward(hours * 3600000 - 1);
      assert.equal(await pending(), 0);
      clock.forward(1);
      assert.equal(await pending(), 5);
    }
    await play({ ...due, questionCount: 5 });
    clock.forward(8 * 86400000);
    assert.equal(await pending(), 0);
    assert.deepEqual(
      (await clock.newWorker().learning(actor)).worlds,
      (await engine.learning(actor)).worlds,
    );
    const timed = configuration("SOLO_STANDARD", [], {
      answerMs: 10000,
      questionCount: 5,
    });
    const timedId = await play(timed, { delays: [102, 102, 450, 1300, 9998] });
    const pace = (await engine.learning(actor)).pace.find(
      (row) => row.mode === "SOLO_STANDARD" && row.seconds === 10,
    );
    assert.deepEqual(pace, {
      mode: "SOLO_STANDARD",
      seconds: 10,
      median: 450,
      answered: 5,
      incorrect: 0,
      timeouts: 0,
    });
    await play(timed, { timeout: true });
    assert.equal(await pending(), 5);
    const before = await getPinned(db, timedId);
    const retired = before.find((q) => q.questionId !== fifth.id);
    const corrected = "Überarbeitetes Beispiel zur isolierten Prüfung.";
    await editFixture(
      db,
      fifth.id,
      { ...fifth.draft, explanation: corrected },
      users.editor.id,
    );
    assert.equal(await pending(), 5);
    await db.$transaction(async (tx) => {
      const where = { id: fifth.id };
      await tx.question.update({ where, data: { status: "IN_REVIEW" } });
      const review = await tx.questionReview.create({
        data: {
          questionId: fifth.id,
          version: 2,
          status: "APPROVED",
          reviewerId: users.admin.id,
          comment: "Isolierte Revision",
        },
      });
      await tx.question.update({
        where,
        data: { status: "APPROVED", reviewedAt: review.reviewedAt },
      });
      await tx.question.update({
        where,
        data: { status: "PUBLISHED", publishedVersion: 2 },
      });
    });
    await db.question.update({
      where: { id: retired.questionId },
      data: { status: "ARCHIVED", publishedVersion: null },
    });
    assert.equal(await pending(), 4);
    const fresh = await play({ ...due, questionCount: 4 });
    assert.ok(
      (await getPinned(db, fresh)).every(
        (q) => q.questionId !== retired.questionId,
      ),
    );
    const replacement = (await getPinned(db, fresh)).find(
      (q) => q.questionId === fifth.id,
    );
    assert.equal(replacement.questionVersion, 2);
    assert.equal(replacement.snapshot.explanation, corrected);
    assert.deepEqual(await getPinned(db, timedId), before);
    const historicalParticipation = () =>
      db.matchParticipant.findFirstOrThrow({
        where: { matchId: solo, playerId: actor.user.id },
        select: {
          playerId: true,
          score: true,
          results: true,
          answers: { orderBy: { id: "asc" } },
        },
      });
    const history = await historicalParticipation();
    assert.equal(history.results.length, 1);
    assert.equal(history.answers.length, 2);
    const removal = await profileRequest(env.server, "me/delete-account", {
      method: "POST",
      cookie: users.editor.cookie,
      body: { password: users.editor.password, confirmation: "KONTO LÖSCHEN" },
    });
    assert.equal(removal.status, 200);
    assert.equal((await exportAccount(users.editor.cookie)).status, 401);
    assert.equal(
      (
        await db.user.findUniqueOrThrow({
          where: { id: actor.user.id },
          select: { status: true },
        })
      ).status,
      "ANONYMIZED",
    );
    assert.deepEqual(await historicalParticipation(), history);
  },
);
test(
  "training API guards ownership and publication, and exports only eligible public metadata",
  { timeout: 90000 },
  async (t) => {
    const env = await authEnvironment(t);
    const users = await editorialFixture(env);
    const managed = await env.node({ TRAINING_ENABLED: "true" });
    const route = (user, path, body) =>
      editorialRequest(managed, "/api/v1/training/" + path, {
        cookie: user?.cookie,
        body,
      });
    assert.equal((await route(null, "catalog")).status, 401);
    const catalog = await route(users.player, "catalog");
    assert.equal(catalog.status, 200);
    assert.equal(catalog.data.bots.length, 12);
    assert.ok(
      !JSON.stringify(catalog.data).match(/seed|optionId|fireAt|knowledge":/),
    );
    assert.deepEqual(
      (
        await route(users.player, "availability", {
          trainingMode: "SOLO_STANDARD",
        })
      ).data,
      { available: 0, maximum: 0, canStart: false },
    );
    assert.equal(
      (
        await route(users.player, "matches", {
          requestId: id(),
          config: {
            trainingMode: "BOT_DUEL",
            bots: [
              { personality: null, difficulty: "ROOKIE", seed: "injected" },
            ],
          },
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await route(users.player, "matches", {
          requestId: id(),
          config: { trainingMode: "SOLO_STANDARD" },
        })
      ).code,
      "GAME_POOL_INSUFFICIENT",
    );
    assert.equal((await route(users.player, "statistics")).data.matches, 0);
  },
);
