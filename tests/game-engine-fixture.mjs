import { randomUUID, createHash } from "node:crypto";
import {
  create,
  current,
  revise,
} from "../apps/server/dist/admin/questions/question-store.js";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { draftFor } from "./question-fixture.mjs";

export async function clockFixture(database) {
  const start = new Date();
  let time = start.valueOf();
  const clock = async () => new Date(time);
  const engine = () =>
    new GameEngine(
      database,
      clock,
      () => "controlled-seed",
      () => 0,
    );
  return {
    engine: engine(),
    newWorker: engine,
    at(date) {
      time = new Date(date).valueOf();
    },
    forward(ms) {
      time += ms;
    },
    timestamp() {
      return time;
    },
  };
}

export async function actorFor(db, id) {
  const session = await db.authenticationSession.create({
    data: {
      userId: id,
      remembered: false,
      expiresAt: new Date(Date.now() + 3_600_000),
      tokenHash: createHash("sha256").update(randomUUID()).digest("hex"),
    },
  });
  return { sessionId: session.id, user: { id } };
}

export async function subcategory(db, parentId, slug = "engine-test-child") {
  return db.category.create({
    data: {
      parentId,
      slug,
      name: "Isolierte Engine-Kategorie",
      description: "Testfixture",
      iconRef: "book",
      themeColor: "#aabbee",
    },
  });
}

export async function publishFixture(
  db,
  editor,
  reviewer,
  categoryId,
  overrides = {},
  origin = "MANUAL",
) {
  const draft = {
    ...draftFor(categoryId, "Isolierte Frage " + randomUUID() + "?"),
    ...overrides,
  };
  return db.$transaction(async (tx) => {
    const { id, version } = await create(tx, draft, editor.id, origin);
    await tx.question.update({ where: { id }, data: { status: "IN_REVIEW" } });
    const review = await tx.questionReview.create({
      data: {
        questionId: id,
        version,
        status: "APPROVED",
        reviewerId: reviewer.id,
        comment: "Testfixture",
      },
    });
    await tx.question.update({
      where: { id },
      data: { status: "APPROVED", reviewedAt: review.reviewedAt },
    });
    await tx.question.update({
      where: { id },
      data: { status: "PUBLISHED", publishedVersion: version },
    });
    return { id, version, draft };
  });
}

export async function editFixture(db, id, draft, editorId) {
  return db.$transaction(async (tx) =>
    revise(tx, await current(tx, id), draft, editorId),
  );
}

export function config(values = {}) {
  return {
    mode: "REFERENCE",
    rootIds: [],
    categoryIds: [],
    difficulties: ["EASY"],
    format: "MULTIPLE_CHOICE",
    questionCount: 1,
    answerMs: 1000,
    preparationMs: 100,
    revealMs: 100,
    ...values,
  };
}

export async function getPinned(db, matchId) {
  return db.matchQuestion.findMany({
    where: { matchId },
    orderBy: { round: { number: "asc" } },
  });
}
