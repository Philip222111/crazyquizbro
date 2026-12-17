import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { copyFile, cp, mkdir, mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  profileCatalog,
  profileDefaults,
} from "../packages/shared/dist/index.js";
import {
  authEnvironment,
  credentials,
  registerVerified,
  request,
} from "./auth-fixture.mjs";
import {
  loginCookie,
  profileRequest,
  seedProfileTopics,
} from "./profile-fixture.mjs";
import { scratchDatabase } from "./database-fixture.mjs";
import { startBackend } from "./realtime-fixture.mjs";
import { prisma } from "../scripts/database.mjs";
import { publicProfileSelect } from "../apps/server/dist/profiles/profile-view.js";

test(
  "migration preserves account credentials and requires fresh MFA for legacy sessions",
  { timeout: 60000 },
  async (t) => {
    const database = scratchDatabase();
    t.after(() => database.cleanup());
    const initial = await mkdtemp(
      join(tmpdir(), "mindclash-profile-migration-"),
    );
    t.after(() => rm(initial, { recursive: true, force: true }));
    const schema = new URL("../apps/server/prisma/", import.meta.url);
    await copyFile(
      new URL("schema.prisma", schema),
      join(initial, "schema.prisma"),
    );
    await mkdir(join(initial, "migrations"));
    await copyFile(
      new URL("migrations/migration_lock.toml", schema),
      join(initial, "migrations", "migration_lock.toml"),
    );
    for (const step of [
      "202612020001_initial",
      "202612020002_integrity",
      "202612020003_query_architecture",
      "202612040001_authentication",
    ]) {
      await cp(
        new URL("migrations/" + step + "/", schema),
        join(initial, "migrations", step),
        { recursive: true },
      );
    }
    assert.equal(
      prisma(
        ["migrate", "deploy", "--schema", join(initial, "schema.prisma")],
        { ...process.env, DATABASE_URL: database.databaseUrl },
      ),
      0,
    );
    const user = credentials();
    const owner = randomUUID(),
      session = randomUUID();
    const cookie = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(cookie).digest("hex");
    const require = createRequire(
      new URL("../apps/server/package.json", import.meta.url),
    );
    const { hash, Algorithm } = require("@node-rs/argon2");
    const passwordHash = await hash(user.password, {
      algorithm: Algorithm.Argon2id,
    });
    await database.db
      .$executeRaw`INSERT INTO "User" (id, username, email, "passwordHash", "emailVerified", "updatedAt")
    VALUES (${owner}::uuid, ${user.username}, ${user.email}, ${passwordHash}, true, CURRENT_TIMESTAMP)`;
    await database.db
      .$executeRaw`INSERT INTO "AuthenticationSession" (id, "userId", "tokenHash", "expiresAt", remembered)
    VALUES (${session}::uuid, ${owner}::uuid, ${tokenHash}, CURRENT_TIMESTAMP + INTERVAL '1 hour', false)`;
    database.migrate();
    const server = await startBackend(t, undefined, undefined, {
      DATABASE_URL: database.databaseUrl,
      AUTH_TOTP_KEY:randomBytes(32).toString("base64"),
    });
    const legacy = await profileRequest(server, "me", {
      cookie: "mindclash_session=" + cookie,
    });
    assert.equal(legacy.status,401);
    assert.ok(await database.db.authenticationSession.findUnique({where:{id:session}}));
    const verified=await loginCookie(server,user);
    const migrated=await profileRequest(server,"me",{cookie:verified});
    assert.equal(migrated.status, 200);
    assert.equal(migrated.data.id, owner);
    assert.equal(migrated.data.displayName, user.username);
    assert.equal(migrated.data.privacy.publicProfile, false);
    const sessions = await database.db.authenticationSession.findMany({
      where: { userId: owner },
    });
    assert.equal(sessions.length,1);
    assert.ok(sessions[0].factorVerifiedAt);
    assert.notEqual(sessions[0].id,session);
  },
);

test(
  "profile ownership, ordered selections, concurrent revisions, privacy, export and deletion",
  { timeout: 70000 },
  async (t) => {
    const { server, database, node } = await authEnvironment(t);
    const secondNode = await node();
    const first = credentials();
    first.username = first.username.replace("_", "-");
    first.email = first.username + "@example.test";
    const other = credentials();
    await registerVerified(server, first);
    await registerVerified(server, other);
    const cookie = await loginCookie(server, first);
    const anotherSession = await loginCookie(secondNode, first);
    const otherCookie = await loginCookie(server, other);
    const { roots, child } = await seedProfileTopics(database);
    const [a, b, c] = roots.map((root) => root.id);
    const read = (path = "me", token = cookie, at = server) =>
      profileRequest(at, path, { cookie: token });
    const write = (body, options = {}) =>
      profileRequest(options.at ?? server, "me", {
        method: "PATCH",
        body,
        cookie: options.cookie ?? cookie,
        origin: options.origin,
        csrf: options.csrf,
      });

    assert.equal((await read("me", "")).status, 401);
    assert.equal((await read(first.username, "")).status, 404);
    assert.equal((await read("does-not-exist", "")).status, 404);
    let profile = (await read()).data;
    assert.equal(profile.visibilityChosen, false);
    const original = profile;
    const staleTab = { cookie: otherCookie, expectedAccount: original.id };
    for (const path of ["me", "me/public-preview", "me/export"])
      assert.equal((await profileRequest(server, path, staleTab)).status, 409);
    assert.equal(
      (
        await profileRequest(server, "me", {
          ...staleTab,
          method: "PATCH",
          body: { revision: 0, knowledge: { favorites: [a] } },
        })
      ).status,
      409,
    );
    assert.equal(
      (
        await profileRequest(server, "me/delete-account", {
          ...staleTab,
          method: "POST",
          body: { password: other.password, confirmation: "KONTO LÖSCHEN" },
        })
      ).status,
      409,
    );
    assert.equal((await read("me", otherCookie)).data.revision, 0);
    assert.equal(profile.complete, 1);
    assert.equal(profile.avatar, profileDefaults.avatar);
    assert.equal(profile.email, first.email);
    assert.equal((await read("me/public-preview")).data, null);
    assert.equal(profileCatalog.length, 24);

    const edit = {
      displayName: "Ürsula Testspiel",
      bio: "Mag Geografie.\nSpielt aus Neugier.",
      avatar: "mathematik",
      banner: "musik",
      accent: "gold",
    };
    for (const body of [
      { edit: { ...edit, displayName: "Admin42" } },
      { edit: { ...edit, displayName: "X\u200bY" } },
      { edit: { ...edit, bio: "<svg>" } },
      { edit: { ...edit, banner: "https://example.test/fake" } },
      { edit: { ...edit, accent: "url(https://example.test)" } },
      { role: "ADMIN" },
      { userId: original.id },
      { knowledge: { loadout: [a, a] } },
      { knowledge: { interests: [child.id] } },
      { knowledge: { loadout: roots.slice(0, 6).map((root) => root.id) } },
      { settings: { language: "nl", showInterestsOnDashboard: true } },
    ])
      assert.equal(
        (await write({ revision: profile.revision, ...body })).status,
        400,
      );
    assert.equal(
      (await write({ revision: profile.revision, edit }, { csrf: false }))
        .status,
      403,
    );
    assert.equal(
      (
        await write(
          { revision: profile.revision, edit },
          { origin: "https://elsewhere.example" },
        )
      ).status,
      403,
    );

    const privacy = {
      publicProfile: true,
      bio: false,
      interests: false,
      signature: true,
      joinedAt: false,
    };
    const result = await write({
      revision: profile.revision,
      edit,
      privacy,
      knowledge: {
        favorites: [child.id, a],
        loadout: [b, a, c],
        interests: [b, a],
      },
    });
    assert.equal(result.status, 200);
    profile = result.data;
    assert.equal(profile.visibilityChosen, true);
    assert.equal(profile.complete, 6);
    assert.deepEqual(profile.knowledge.loadout, [b, a, c]);
    const readPublicFields = () =>
      database.db.user.findUniqueOrThrow({
        where: { id: original.id },
        select: publicProfileSelect,
      });
    const limited = await readPublicFields();
    assert.deepEqual(limited.categoryPreferences, []);
    assert.deepEqual(Object.keys(limited.settings).sort(), [
      "profileVisibility",
      "showBio",
      "showInterests",
      "showJoinedAt",
      "showSignature",
    ]);
    assert.equal(
      (await read("me", anotherSession, secondNode)).data.displayName,
      edit.displayName,
    );
    const publicView = (await read(first.username, "", secondNode)).data;
    assert.equal(publicView.displayName, edit.displayName);
    assert.deepEqual((await read("me/public-preview")).data, publicView);
    for (const [label, perform] of [
      ["private", () => read("me", anotherSession, secondNode)],
      ["public", () => read(first.username, "", secondNode)],
    ]) {
      const durations = [];
      for (let i = 0; i < 12; i++) {
        const start = performance.now();
        assert.equal((await perform()).status, 200);
        durations.push(performance.now() - start);
      }
      durations.sort((left, right) => left - right);
      t.diagnostic(
        `Profile read ${label}: median ${durations[6].toFixed(1)} ms, max ${durations.at(-1).toFixed(1)} ms, 12 requests`,
      );
    }
    for (const field of [
      "email",
      "bio",
      "interests",
      "signature",
      "joinedAt",
      "role",
      "settings",
      "knowledge",
    ])
      assert.equal(Object.hasOwn(publicView, field), false, field);

    const revised = await Promise.all([
      write({ revision: profile.revision, knowledge: { loadout: [a, c, b] } }),
      write(
        {
          revision: profile.revision,
          privacy: { ...privacy, bio: true, interests: true, joinedAt: true },
        },
        { at: secondNode, cookie: anotherSession },
      ),
    ]);
    assert.deepEqual(revised.map((reply) => reply.status).sort(), [200, 409]);
    assert.equal(
      revised.find((reply) => reply.status === 409).code,
      "PROFILE_CHANGED",
    );
    profile = (await read()).data;
    const writeStart = performance.now();
    const final = await write({
      revision: profile.revision,
      privacy: { ...privacy, bio: true, interests: true, joinedAt: true },
      knowledge: { loadout: [c, b, a] },
      settings: { language: "de", showInterestsOnDashboard: false },
    });
    assert.equal(final.status, 200);
    t.diagnostic(
      `Atomic profile settings and loadout write: ${(performance.now() - writeStart).toFixed(1)} ms`,
    );
    assert.equal(final.data.settings.showInterestsOnDashboard, false);
    const visible = (await read(first.username, "")).data;
    assert.deepEqual(
      (await readPublicFields()).categoryPreferences.map(
        ({ kind, category }) => [kind, category.id],
      ),
      [
        ["INTEREST", b],
        ["INTEREST", a],
      ],
    );
    assert.equal(visible.bio, edit.bio);
    assert.deepEqual(
      visible.signature.map((topic) => topic.id),
      [b, a],
    );
    await database.db.category.update({
      where: { id: b },
      data: { active: false },
    });
    const filtered = (await read()).data;
    assert.deepEqual(filtered.knowledge.loadout, [c, a]);
    assert.deepEqual(filtered.knowledge.interests, [a]);
    assert.deepEqual(
      (await read(first.username, "")).data.interests.map((topic) => topic.id),
      [a],
    );

    const { quickTraining } =
      await import("../packages/shared/dist/training.js");
    const preset = { name: "Mein Training", config: quickTraining };
    const revision = filtered.revision;
    for (const invalid of [
      [preset, { ...preset, name: "MEIN TRAINING" }],
      [{ ...preset, config: { ...quickTraining, questionCount: -1 } }],
      Array.from({ length: 13 }, (_, i) => ({ ...preset, name: String(i) })),
    ]) {
      assert.equal(
        (await write({ revision, trainingPresets: invalid })).status,
        400,
      );
    }
    assert.equal(
      (await write({ revision, trainingPresets: [preset] })).status,
      200,
    );
    const synced = (await read("me", anotherSession, secondNode)).data;
    assert.deepEqual(synced.trainingPresets, [preset]);
    assert.deepEqual((await read("me", otherCookie)).data.trainingPresets, []);
    assert.equal(
      Object.hasOwn((await read(first.username, "")).data, "trainingPresets"),
      false,
    );
    assert.equal((await write({ revision, trainingPresets: [] })).status, 409);
    const renamed = { ...preset, name: "Zweite Fassung" };
    const changed = await write({
      revision: synced.revision,
      trainingPresets: [renamed],
    });
    assert.equal(changed.status, 200);
    assert.deepEqual((await read("me/export")).data.account.trainingPresets, [
      renamed,
    ]);
    assert.equal(
      (await write({ revision: changed.data.revision, trainingPresets: [] }))
        .status,
      200,
    );

    // Isolated shop fixtures must belong only to the account being removed.
    await database.db.coinEntry.createMany({
      data: [
        { userId: original.id, reference: "game:profile-test", amount: 20 },
        { userId: original.id, reference: "item:helmet.crown", amount: -20 },
      ],
    });
    await database.db.equipment.create({
      data: { userId: original.id, slot: "helmet", item: "helmet.crown" },
    });
    const fact = randomUUID();
    await database.db.quizshowExposure.create({
      data: { userId: original.id, canonical: fact, seenAt: new Date() },
    });
    const { db } = database;
    const owner = original.id;
    const peer = (await read("me", otherCookie)).data.id;
    const seat = randomUUID();
    const standing = {
      id: seat,
      status: "BANKED",
      correct: 2,
      reached: 2,
      secured: 2,
      used: [],
      averageMs: 530,
    };
    const room = await db.quizshowRoom.create({
      data: {
        code: "PRIVATE1",
        hostSeat: seat,
        language: "de",
        phase: "LOBBY",
        expiresAt: new Date(Date.now() + 60000),
        state: { internal: "hidden-test-state" },
        seats: {
          create: {
            id: seat,
            userId: owner,
            name: "Test",
            avatar: "weltraum",
            seenAt: new Date(),
          },
        },
        invites: { create: { hostId: owner, userId: peer } },
        results: {
          create: {
            run: 1,
            endedAt: new Date(),
            standings: [
              standing,
              { ...standing, id: randomUUID(), correct: 7 },
            ],
          },
        },
      },
    });
    const match = await db.match.create({
      data: {
        mode: "UNRANKED",
        creatorId: peer,
        ruleVersion: "test",
        coreLobby: {
          create: { code: "PRIVATE2", invites: { create: { userId: owner } } },
        },
      },
    });
    const question = await db.question.create({
      data: {
        categoryId: child.id,
        type: "MULTIPLE_CHOICE",
        difficulty: "EASY",
        language: "de",
        text: "Testfrage",
        explanation: "hidden-test-explanation",
      },
    });
    const ticket = await db.questionReport.create({
      data: {
        reporterId: owner,
        questionId: question.id,
        questionVersion: 1,
        reason: "WORDING",
        language: "de",
      },
    });
    await db.coreRating.create({
      data: { userId: owner, value: 1012, matches: 1 },
    });
    await db.coreFriendship.create({
      data: {
        id: [owner, peer].sort().join(":"),
        requesterId: owner,
        recipientId: peer,
        accepted: true,
      },
    });
    const ownData = (await read("me/export")).data;
    assert.equal(ownData.shop.entries.length, 2);
    assert.equal(ownData.shop.equipment[0].item, "helmet.crown");
    assert.deepEqual(ownData.multiplayer.rating, { value: 1012, matches: 1 });
    assert.equal(ownData.multiplayer.relationships[0].recipientId, peer);
    assert.deepEqual(ownData.multiplayer.matchInvites, [
      { matchId: match.id, userId: owner },
    ]);
    assert.deepEqual(ownData.multiplayer.showInvites, [
      { roomId: room.id, hostId: owner, userId: peer },
    ]);
    assert.deepEqual(
      ownData.quizshow[0].results.map((row) => row.correct),
      [2],
    );
    assert.deepEqual(
      ownData.questionReports.map((row) => row.id),
      [ticket.id],
    );
    assert.doesNotMatch(JSON.stringify(ownData), /PRIVATE[12]|hidden-test/);
    const exported = await read("me/export", otherCookie);
    assert.deepEqual(exported.data.questionReports, []);
    assert.deepEqual(exported.data.quizshowHistory, []);
    assert.deepEqual(
      (await read("me/export")).data.quizshowHistory.map((q) => q.canonical),
      [fact],
    );
    assert.deepEqual(exported.data.shop, { entries: [], equipment: [] });
    assert.equal(exported.data.account.email, other.email);
    assert.ok(exported.data.activity.sessions.length > 0);
    assert.equal(exported.data.activity.status, "ACTIVE");
    assert.equal(exported.data.trainingStatistics.matches, 0);
    assert.doesNotMatch(
      JSON.stringify(exported.data),
      /recoveryHashes|factorVerifiedAt|requestId|passwordHash|tokenHash|smtp|secret/i,
    );
    assert.ok(!JSON.stringify(exported.data).includes(first.email));
    assert.doesNotMatch(
      JSON.stringify((await read("me/export")).data),
      /passwordHash|tokenHash|sessionId/i,
    );
    assert.equal(exported.headers.get("cache-control"), "no-store");
    const remove = (body, token = cookie) =>
      profileRequest(secondNode, "me/delete-account", {
        method: "POST",
        body,
        cookie: token,
      });
    assert.equal(
      (
        await remove({
          password: other.password,
          confirmation: "KONTO LÖSCHEN",
        })
      ).status,
      401,
    );
    assert.equal(
      (await remove({ password: first.password, confirmation: "ja" })).status,
      400,
    );
    assert.equal(
      (
        await remove(
          { password: first.password, confirmation: "KONTO LÖSCHEN" },
          "",
        )
      ).status,
      401,
    );
    assert.equal(
      (
        await remove({
          password: first.password,
          confirmation: "KONTO LÖSCHEN",
        })
      ).status,
      200,
    );
    assert.equal((await read(first.username, "")).status, 404);
    assert.equal((await read("me", anotherSession)).status, 401);
    assert.equal(
      (
        await request(server, "login", {
          body: { identity: first.username, password: first.password },
        })
      ).status,
      401,
    );
    const deleted = await database.db.user.findUniqueOrThrow({
      where: { id: original.id },
      include: {
        profile: true,
        categoryPreferences: true,
        settings: true,
        sessions: true,
      },
    });
    assert.equal(deleted.status, "ANONYMIZED");
    assert.equal(
      await database.db.quizshowExposure.count({
        where: { userId: original.id },
      }),
      0,
    );
    assert.equal(
      await database.db.coinEntry.count({ where: { userId: original.id } }),
      0,
    );
    assert.equal(
      await database.db.equipment.count({ where: { userId: original.id } }),
      0,
    );
    assert.equal(await db.coreFriendship.count(), 0);
    assert.equal(await db.coreInvite.count(), 0);
    assert.equal(await db.quizshowInvite.count(), 0);
    assert.equal(await db.coreRating.count({ where: { userId: owner } }), 0);
    const priorSeat = await db.quizshowSeat.findUniqueOrThrow({
      where: { id: seat },
    });
    assert.equal(priorSeat.userId, null);
    assert.equal(priorSeat.name, "Ehemaliger Spieler");
    assert.equal(priorSeat.removed, true);
    assert.equal(
      (await db.quizshowRoom.findUniqueOrThrow({ where: { id: room.id } }))
        .phase,
      "CANCELLED",
    );
    assert.equal(
      (await db.questionReport.findUniqueOrThrow({ where: { id: ticket.id } }))
        .reporterId,
      null,
    );
    assert.equal(
      (await read("me/export", otherCookie)).data.multiplayer.relationships
        .length,
      0,
    );
    assert.equal((await read("me/export", cookie)).status, 401);
    assert.equal(deleted.passwordHash, null);
    assert.equal(deleted.profile.displayName, "Ehemaliger Spieler");
    assert.equal(deleted.profile.bio, null);
    assert.equal(deleted.settings, null);
    assert.deepEqual(deleted.sessions, []);
    assert.deepEqual(deleted.categoryPreferences, []);
    assert.equal((await read("me", otherCookie)).status, 200);
  },
);
