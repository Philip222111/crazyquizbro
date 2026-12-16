import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdir } from "node:fs/promises";
import { createRequire } from "node:module";
const { Prisma } = createRequire(new URL("../apps/server/package.json", import.meta.url))("@prisma/client");
import { API, CATEGORY_PATH } from "../packages/shared/dist/index.js";
import { startApi } from "./system-fixture.mjs";
import { scratchDatabase } from "./database-fixture.mjs";
const { QuestionService } =
  await import("../apps/server/dist/database/question.service.js");
const { UserDataService } =
  await import("../apps/server/dist/database/user-data.service.js");
const { seedDevelopmentData } =
  await import("../apps/server/dist/database/seed.js");
const { QuestionsService } =
  await import("../apps/server/dist/modules/questions/questions.module.js");
const { readConfig } = await import("../apps/server/dist/config.js");

const { schema, databaseUrl, db, migrate, cleanup } = scratchDatabase();
const questions = new QuestionService({ db });
const users = new UserDataService({ db });

before(migrate);
after(cleanup);

const suffix = () => randomUUID().slice(0, 8);
function categoryInput(slug, parentId) {
  return {
    slug,
    name: slug,
    description: "Test fixture",
    iconRef: "test",
    themeColor: "#123ABC",
    parentId,
  };
}
const category = (parentId) =>
  db.category.create({ data: categoryInput("fixture-" + suffix(), parentId) });
const draftInput = (categoryId) => ({
  categoryId,
  text: "Test: Welche Zahl ist gerade?",
  type: "MULTIPLE_CHOICE",
  difficulty: "EASY",
  language: "de-CH",
  explanation: "Zwei ist durch zwei teilbar.",
  options: [
    { text: "Zwei", isCorrect: true },
    { text: "Drei", isCorrect: false },
  ],
  sources: [
    { name: "Test fixture", reference: "Mathematisches Rechenbeispiel" },
  ],
});
function userInput(tag = suffix()) {
  return {
    username: "fixture_" + tag,
    email: "fixture_" + tag + "@example.invalid",
    displayName: "Testprofil",
  };
}

test("PostgreSQL connection, migration ledger, UTC timestamps and all models", async () => {
  const [record] =
    await db.$queryRaw`SELECT current_schema() AS schema, version() AS engine`;
  assert.equal(record.schema, schema);
  assert.match(record.engine, /^PostgreSQL 17\./);
  const ledger = await db.$queryRaw`
    SELECT migration_name FROM "_prisma_migrations"
    WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
  const migrations = await readdir(
    new URL("../apps/server/prisma/migrations/", import.meta.url),
    {
      withFileTypes: true,
    },
  );
  assert.deepEqual(
    ledger.map((row) => row.migration_name).sort(),
    migrations
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort(),
  );
  const tables =
    await db.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = current_schema()`;
  assert.deepEqual(
    tables.map((row) => row.table_name).filter((name) => name !== "_prisma_migrations").sort(),
    // The public trial migration also installs one SQL-only table.
    [...Prisma.dmmf.datamodel.models.map((model) => model.dbName ?? model.name), "TrialFingerprint"].sort(),
  );
  for (const table of [
    "CanonicalAnswerSet",
    "QuestionCanonicalAlias",
    "BotTurn",
    "AuthenticationSession",
    "AuthenticationToken",
    "SecurityEvent",
    "UsernameClaim",
    "PendingEmailChange",
    "SecondFactor",
    "AdminAuditEvent",
    "ProfileReport",
    "PlatformControl",
    "Announcement",
  ])
    assert.ok(
      tables.some((record) => record.table_name === table),
      table,
    );
  const columns =
    await db.$queryRaw`SELECT data_type FROM information_schema.columns
    WHERE table_schema = current_schema() AND column_name IN ('createdAt','updatedAt','startedAt','endedAt','answeredAt','reviewedAt','verifiedAt')`;
  assert.ok(columns.length > 10);
  assert.ok(
    columns.every((row) => row.data_type === "timestamp with time zone"),
  );
});

test("seed repeatability, distribution, difficulty, answer shapes and zero approvals", async () => {
  const counts = () =>
    Promise.all([
      db.category.count({ where: { parentId: null } }),
      db.category.count({ where: { parentId: { not: null } } }),
      db.question.count(),
      db.questionOption.count(),
      db.questionSource.count(),
      db.questionReview.count(),
    ]);
  await seedDevelopmentData(db);
  const original = await counts();
  await seedDevelopmentData(db);
  assert.deepEqual(await counts(), original);
  assert.deepEqual(original.slice(0, 4), [24, 72, 120, 312]);
  assert.ok(original[4] > 0);
  assert.equal(original[5], 0);
  const fixtures = await db.question.findMany({
    include: { category: true, options: true },
  });
  assert.equal(new Set(fixtures.map((q) => q.text)).size, 120);
  assert.equal(new Set(fixtures.map((q) => q.type)).size, 2);
  assert.equal(new Set(fixtures.map((q) => q.difficulty)).size, 4);
  assert.ok(
    fixtures.every(
      (q) =>
        q.status === "DRAFT" &&
        q.developmentKey.startsWith("dev-v1:") &&
        q.explanation &&
        q.options.filter((o) => o.isCorrect).length === 1,
    ),
  );
  const byRoot = new Map();
  for (const q of fixtures)
    byRoot.set(q.category.parentId, (byRoot.get(q.category.parentId) ?? 0) + 1);
  assert.equal(byRoot.size, 24);
  assert.ok([...byRoot.values()].every((count) => count === 5));
  await assert.rejects(questions.submit(fixtures[0].id, 1), /non-development/);
  console.log(
    "Seed: 24 roots / 72 subcategories / 120 unique drafts / 0 releases",
  );
});

test("normalized account creation, atomic profile/settings, uniqueness and no raw credential", async () => {
  const input = userInput();
  const created = await users.createProfileAccount({
    ...input,
    username: " " + input.username.toUpperCase(),
    email: input.email.toUpperCase() + " ",
  });
  assert.equal(created.username, input.username);
  assert.equal(created.profile.userId, created.id);
  assert.equal(created.profile.level, 1);
  assert.equal(
    (await db.userSettings.findUniqueOrThrow({ where: { userId: created.id } }))
      .profileVisibility,
    "PRIVATE",
  );
  await assert.rejects(
    users.createProfileAccount({ ...input, email: userInput().email }),
    { code: "P2002" },
  );
  await assert.rejects(
    users.createProfileAccount({ ...input, username: userInput().username }),
    { code: "P2002" },
  );
  await assert.rejects(
    db.user.create({
      data: { email: "uppercase@example.invalid", username: "UPPERCASE" },
    }),
  );
  const invalid = userInput();
  await assert.rejects(
    users.createProfileAccount({
      ...invalid,
      passwordHash: "plaintext-test-value",
    }),
  );
  assert.equal(await db.user.count({ where: { email: invalid.email } }), 0);
  assert.equal("passwordHash" in created, false);
});

test("category recursion, dangling links and concurrent cycle rejection", async () => {
  const root = await category();
  const child = await category(root.id);
  const leaf = await category(child.id);
  await assert.rejects(
    db.category.update({ where: { id: root.id }, data: { parentId: leaf.id } }),
    /cycle/,
  );
  await assert.rejects(
    db.category.update({ where: { id: root.id }, data: { parentId: root.id } }),
    /cycle/,
  );
  await assert.rejects(category(randomUUID()), { code: "P2003" });
  await assert.rejects(db.category.delete({ where: { id: root.id } }), {
    code: "P2003",
  });
  const a = await category(),
    b = await category();
  const race = await Promise.allSettled([
    db.category.update({ where: { id: a.id }, data: { parentId: b.id } }),
    db.category.update({ where: { id: b.id }, data: { parentId: a.id } }),
  ]);
  assert.equal(
    race.filter((result) => result.status === "fulfilled").length,
    1,
  );
});

test("question validation, review, immutable approval, revision and rejection", async () => {
  const root = await category();
  const input = draftInput(root.id);
  await assert.rejects(
    questions.createDraft({ ...input, categoryId: randomUUID() }),
    /active category/,
  );
  for (const options of [
    [],
    [{ text: "Nur eins", isCorrect: true }],
    input.options.map((o) => ({ ...o, isCorrect: true })),
    input.options.map((o) => ({ ...o, isCorrect: false })),
    [
      { text: "Doppelt", isCorrect: true },
      { text: " doppelt ", isCorrect: false },
    ],
  ]) {
    await assert.rejects(
      questions.createDraft({ ...input, options }),
      /Invalid options/,
    );
  }
  await assert.rejects(
    questions.createDraft({ ...input, type: "TRUE_FALSE" }),
    /Invalid options/,
  );
  const truth = [
    { text: "Wahr", isCorrect: true },
    { text: "Falsch", isCorrect: false },
  ];
  const noSource = await questions.createDraft({
    ...input,
    type: "TRUE_FALSE",
    options: truth,
    sources: [],
  });
  await questions.submit(noSource.id, 1);
  await assert.rejects(
    questions.review(noSource.id, {
      version: 1,
      status: "APPROVED",
      comment: "Test",
    }),
    /traceable source/,
  );
  assert.equal(
    await db.questionReview.count({ where: { questionId: noSource.id } }),
    0,
  );
  assert.equal(
    (
      await questions.review(noSource.id, {
        version: 1,
        status: "REJECTED",
        comment: "Test: keine Quelle",
      })
    ).status,
    "REJECTED",
  );
  const question = await questions.createDraft(input);
  await assert.rejects(
    db.question.update({
      where: { id: question.id },
      data: { status: "APPROVED" },
    }),
    /Approval requires/,
  );
  await questions.submit(question.id, 1);
  const { email, username } = userInput();
  const reviewer = await db.user.create({
    data: { email, username, role: "EDITOR" },
  });
  await assert.rejects(
    questions.review(question.id, {
      version: 2,
      status: "APPROVED",
      comment: "Stale",
    }),
    /submitted/,
  );
  assert.equal(
    (
      await questions.review(question.id, {
        version: 1,
        status: "APPROVED",
        comment: "Testfreigabe",
        reviewerId: reviewer.id,
      })
    ).status,
    "APPROVED",
  );
  await assert.rejects(
    db.question.update({
      where: { id: question.id },
      data: { text: "Unerlaubt" },
    }),
    /new draft version/,
  );
  await assert.rejects(
    db.questionOption.deleteMany({ where: { questionId: question.id } }),
    /cannot be changed/,
  );
  await db.user.delete({ where: { id: reviewer.id } });
  assert.equal(
    (
      await db.questionReview.findFirstOrThrow({
        where: { questionId: question.id },
      })
    ).reviewerId,
    null,
  );
  const revised = await questions.revise(question.id, 1, {
    ...input,
    text: "Test: Welche der Antworten ist gerade?",
  });
  assert.equal(revised.status, "DRAFT");
  assert.equal(revised.version, 2);
  assert.equal(revised.reviewedAt, null);
  assert.equal(
    await db.questionReview.count({
      where: { questionId: question.id, version: 1, status: "APPROVED" },
    }),
    1,
  );
  await assert.rejects(questions.revise(question.id, 1, input), /changed/);
  assert.equal((await questions.archive(question.id, 2)).status, "ARCHIVED");
});

test("ranked gating, immutable history, match constraints, attempts and transaction rollback", async () => {
  const root = await category();
  const input = draftInput(root.id);
  const question = await questions.createDraft(input);
  const player = await users.createProfileAccount(userInput());
  const match = await db.match.create({
    data: { mode: "test-fixture", ranked: true, ruleVersion: "test-1" },
  });
  const round = await db.matchRound.create({
    data: { matchId: match.id, categoryId: root.id, number: 1 },
  });
  await assert.rejects(
    db.matchRound.create({
      data: { matchId: match.id, categoryId: root.id, number: 1 },
    }),
    { code: "P2002" },
  );
  const placement = {
    matchId: match.id,
    roundId: round.id,
    questionId: question.id,
    position: 0,
    timeLimitMs: 12000,
  };
  await assert.rejects(questions.addMatchQuestion(placement), /not eligible/);
  await assert.rejects(
    db.matchQuestion.create({
      data: {
        ...placement,
        questionVersion: 1,
        difficulty: "EASY",
        snapshot: {},
      },
    }),
    /ineligible/,
  );
  await questions.submit(question.id, 1);
  await questions.review(question.id, {
    version: 1,
    status: "APPROVED",
    comment: "Testfreigabe",
  });
  const placed = await questions.addMatchQuestion(placement);
  assert.equal("explanation" in placed.question, false);
  assert.ok(placed.question.options.every((o) => !("isCorrect" in o)));
  const history = await db.matchQuestion.findUniqueOrThrow({
    where: { id: placed.id },
  });
  await questions.revise(question.id, 1, { ...input, text: "Spätere Version" });
  assert.equal(
    (await db.matchQuestion.findUniqueOrThrow({ where: { id: placed.id } }))
      .snapshot.text,
    input.text,
  );
  assert.equal(history.questionVersion, 1);
  await assert.rejects(
    db.matchQuestion.update({
      where: { id: placed.id },
      data: { snapshot: {} },
    }),
    /immutable/,
  );
  await assert.rejects(db.question.delete({ where: { id: question.id } }), {
    code: "P2003",
  });
  await assert.rejects(
    db.match.update({ where: { id: match.id }, data: { ranked: false } }),
    /cannot change/,
  );
  const participant = { matchId: match.id, playerId: player.id };
  const entry = await db.matchParticipant.create({ data: participant });
  await assert.rejects(db.matchParticipant.create({ data: participant }), {
    code: "P2002",
  });
  const answer = {
    matchId: match.id,
    participantId: entry.id,
    matchQuestionId: placed.id,
    answer: { optionId: history.snapshot.options[0].id },
    responseTimeMs: 500,
    correct: true,
    points: 1,
  };
  await db.playerAnswer.create({ data: answer });
  await db.playerAnswer.create({ data: { ...answer, attempt: 2 } });
  await assert.rejects(db.playerAnswer.create({ data: answer }), {
    code: "P2002",
  });
  const other = await db.match.create({
    data: { mode: "test-fixture", ruleVersion: "test-1" },
  });
  const outsider = await db.matchParticipant.create({
    data: { matchId: other.id, playerId: player.id },
  });
  await assert.rejects(
    db.playerAnswer.create({ data: { ...answer, participantId: outsider.id } }),
    { code: "P2003" },
  );
  await assert.rejects(
    db.matchResult.create({
      data: { matchId: match.id, participantId: outsider.id, outcome: "WON" },
    }),
    { code: "P2003" },
  );
  const result = {
    matchId: match.id,
    participantId: entry.id,
    outcome: "WON",
    placement: 1,
    experience: 2,
    ratingDelta: 3,
  };
  await db.matchResult.create({ data: result });
  await assert.rejects(db.matchResult.create({ data: result }), {
    code: "P2002",
  });
  await assert.rejects(db.user.delete({ where: { id: player.id } }), {
    code: "P2003",
  });
  await assert.rejects(db.match.delete({ where: { id: match.id } }), {
    code: "P2003",
  });
  const rollback = { matchId: match.id, categoryId: root.id, number: 2 };
  await assert.rejects(
    db.$transaction([
      db.matchRound.create({ data: rollback }),
      db.matchResult.create({ data: result }),
    ]),
    { code: "P2002" },
  );
  assert.equal(
    await db.matchRound.count({ where: { matchId: match.id, number: 2 } }),
    0,
  );
});

test("health returns readiness with the real isolated PostgreSQL database", async (t) => {
  const host = await startApi(t, databaseUrl);
  const health = await fetch(host + API.health);
  assert.equal(health.status, 200);
  const data = await health.json();
  assert.equal(data.status, "ok");
  assert.equal(data.database, "available");
  assert.ok(data.uptimeSeconds > 0);
  const readiness = await fetch(host + API.ready);
  assert.equal(readiness.status, 200);
  assert.equal((await readiness.json()).data.database, "available");
});

test("real category endpoints: root list, detail, children, tree, search, filters and stable pages", async (t) => {
  const geography = await db.category.findUniqueOrThrow({
    where: { slug: "geografie" },
  });
  const inactive = await db.category.create({
    data: { ...categoryInput("fixture-inactive", geography.id), active: false },
  });
  const cities = await db.category.findUniqueOrThrow({
    where: { slug: "geografie-staedte" },
  });
  const [grandchild, hidden] = await Promise.all([
    db.category.create({
      data: categoryInput("fixture-grandchild", cities.id),
    }),
    db.category.create({ data: categoryInput("fixture-hidden", inactive.id) }),
  ]);
  const host = await startApi(t, databaseUrl);
  async function get(suffix, status = 200) {
    const response = await fetch(host + CATEGORY_PATH + suffix);
    assert.equal(response.status, status, suffix);
    const body = await response.json();
    assert.equal(body.meta.requestId, response.headers.get("x-request-id"));
    return body;
  }
  const roots = await get("?level=root&limit=100");
  const rootCount = await db.category.count({
    where: { active: true, parentId: null },
  });
  assert.equal(roots.meta.total, rootCount);
  assert.equal(roots.data.length, rootCount);
  assert.ok(roots.data.some((row) => row.slug === "mystery"));
  const { data } = await get("/" + geography.id);
  assert.deepEqual(Object.keys(data).sort(), [
    "description",
    "iconRef",
    "id",
    "name",
    "parentId",
    "slug",
    "sortOrder",
    "themeColor",
  ]);
  const children = await get(
    "/" + geography.id + "/children?sort=slug&direction=desc",
  );
  assert.equal(children.meta.total, 3);
  assert.deepEqual(
    children.data.map((row) => row.slug),
    ["geografie-staedte", "geografie-laender", "geografie-flaggen"],
  );
  const search = await get(
    "?parentId=" + geography.id + "&level=child&search=FLAG",
  );
  assert.equal(search.data.length, 1);
  assert.equal(search.data[0].slug, "geografie-flaggen");
  assert.equal((await get("?slug=geografie")).data[0].id, geography.id);
  assert.equal((await get("?search=%25")).meta.total, 0);
  const page1 = await get("?level=root&page=1&limit=2&sort=slug");
  const page2 = await get("?level=root&page=2&limit=2&sort=slug");
  assert.equal(page1.meta.totalPages, Math.ceil(rootCount / 2));
  assert.deepEqual(
    page1.data.map((row) => row.id),
    (await get("?level=root&page=1&limit=2&sort=slug")).data.map(
      (row) => row.id,
    ),
  );
  assert.ok(
    page2.data.every((row) => page1.data.every((first) => first.id !== row.id)),
  );
  const tree = await get("/tree?depth=2");
  assert.equal(
    tree.data.find((row) => row.id === geography.id).children.length,
    3,
  );
  assert.ok(
    (await get("/tree?depth=1")).data.every((row) => row.children.length === 0),
  );
  const geoSubtree = (await get("/tree?depth=3")).data.find(
    (row) => row.id === geography.id,
  );
  assert.deepEqual(
    geoSubtree.children
      .find((row) => row.id === cities.id)
      .children.map(({ id }) => id),
    [grandchild.id],
  );
  assert.doesNotMatch(JSON.stringify(geoSubtree), new RegExp(hidden.id));
  for (const suffix of [
    "/" + inactive.id,
    "/" + inactive.id + "/children",
    "/" + randomUUID(),
  ]) {
    assert.equal((await get(suffix, 404)).error.code, "RESOURCE_NOT_FOUND");
  }
  for (const suffix of [
    "/not-a-uuid",
    "/" + geography.id + "?extra=test",
    "/tree?depth=9",
    "?role=ADMIN",
    "?limit=0",
    "?limit=101",
    "?page=10001",
    "?page=2&page=3",
    "?sort=createdAt",
    "?slug=UPPER",
    "?level=root&parentId=" + geography.id,
    "?parentId=not-a-uuid",
    "?x%5By%5D=true",
  ])
    assert.equal((await get(suffix, 400)).error.code, "VALIDATION_FAILED");
});

test("internal questions query selects eligible current versions and loads immutable older versions", async () => {
  const root = await category();
  const reader = new QuestionsService({ db }, readConfig({}));
  const input = {
    ...draftInput(root.id),
    difficulty: "EXPERT",
    text: "Task 03: Historisches Fragenfixture",
  };
  const question = await questions.createDraft(input);
  await questions.submit(question.id, 1);
  await questions.review(question.id, {
    version: 1,
    status: "APPROVED",
    comment: "Freigabe nur für diesen Test",
  });
  const draft = await questions.createDraft({
    ...input,
    text: "Task 03: Ungeprüftes Fragenfixture",
    type: "TRUE_FALSE",
    options: [
      { text: "Wahr", isCorrect: true },
      { text: "Falsch", isCorrect: false },
    ],
  });
  const found = await reader.search({
    categoryId: root.id,
    difficulty: "EXPERT",
    language: "de-ch",
    type: "TRUE_FALSE",
    status: "DRAFT",
    search: "ungeprüftes",
    limit: 1,
  });
  assert.equal(found.items[0].id, draft.id);
  assert.equal(found.pagination.total, 1);
  assert.equal(
    (await reader.search({ categoryId: root.id, difficulty: "EASY" }))
      .pagination.total,
    0,
  );
  assert.equal(
    (await reader.search({ categoryId: root.id, language: "en" })).pagination
      .total,
    0,
  );
  assert.equal(
    (await reader.selectApproved({ categoryId: root.id })).items[0].id,
    question.id,
  );
  assert.equal(
    (
      await reader.selectApproved({
        categoryId: root.id,
        excludedIds: [question.id],
      })
    ).pagination.total,
    0,
  );
  const matchup = await db.match.create({
    data: { mode: "test-fixture", ranked: true, ruleVersion: "1" },
  });
  const round = await db.matchRound.create({
    data: { matchId: matchup.id, categoryId: root.id, number: 1 },
  });
  await questions.addMatchQuestion({
    matchId: matchup.id,
    roundId: round.id,
    questionId: question.id,
    position: 0,
    timeLimitMs: 12000,
  });
  assert.equal(
    (await reader.selectApproved({ categoryId: root.id, matchId: matchup.id }))
      .pagination.total,
    0,
  );
  await questions.revise(question.id, 1, {
    ...input,
    text: "Task 03: Neue Fragenversion",
  });
  const historical = await reader.load(question.id, 1);
  assert.equal(historical.text, input.text);
  assert.equal(historical.status, "APPROVED");
  assert.equal(historical.options[0].isCorrect, true);
  assert.equal(historical.sources[0].name, "Test fixture");
  assert.equal(historical.reviews[0].status, "APPROVED");
  assert.equal((await reader.load(question.id, 2)).status, "DRAFT");
  assert.equal(
    (await reader.selectApproved({ categoryId: root.id })).pagination.total,
    0,
  );
  await assert.rejects(reader.load(question.id, 3), { status: 404 });
  await assert.rejects(
    db.questionRevision.delete({
      where: { questionId_version: { questionId: question.id, version: 1 } },
    }),
    /immutable/,
  );
  const payload = JSON.stringify(reader.toPublic(historical));
  for (const key of [
    "isCorrect",
    "explanation",
    "sources",
    "reviews",
    "Freigabe",
  ])
    assert.ok(!payload.includes(key));
});
