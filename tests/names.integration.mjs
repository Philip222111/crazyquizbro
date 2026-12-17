import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  authEnvironment,
  credentials,
  registerVerified,
  request,
} from "./auth-fixture.mjs";
import { loginCookie, profileRequest } from "./profile-fixture.mjs";
import { editorialRequest } from "./question-fixture.mjs";

const reason = "Isolierte Namensprüfung";
const timeout = 120_000;

// Live API, real enrolment and separate PostgreSQL schema/Redis prefix per test.
async function fixture(t) {
  const {
    server,
    database: { db },
    node,
  } = await authEnvironment(t);
  async function account(role = "PLAYER", visible = false) {
    const user = credentials();
    await registerVerified(server, user);
    const { id } = await db.user.update({
      where: { username: user.username },
      data: {
        role,
        ...(visible && {
          settings: { update: { profileVisibility: "PUBLIC" } },
        }),
      },
    });
    return { ...user, id, cookie: await loginCookie(server, user) };
  }
  const send = (user, path, body, host = server) =>
    editorialRequest(host, path, { cookie: user?.cookie, body });
  const manage = (user, path, body) =>
    send(user, "/api/v1/admin/names/" + path, body);
  const options = async (user, target) =>
    (await send(user, "/api/v1/profiles/" + target.id + "/reports/options"))
      .data;
  const report = (user, target, nameVersion, extra, host) =>
    send(
      user,
      "/api/v1/profiles/" + target.id + "/reports",
      {
        reason: "NAME",
        detail: "Isolierte Testmeldung",
        nameVersion,
        ...extra,
      },
      host,
    );
  const find = async (user, target, closed = false) => {
    const list = await manage(user, "cases?page=1&closed=" + closed);
    assert.equal(list.status, 200);
    return list.data.items.find((item) => item.targetId === target.id);
  };
  const decision = (user, row, action, field) =>
    manage(user, "cases/" + row.id, {
      action,
      field,
      updatedAt: row.updatedAt,
      reason,
    });
  const change = (user, username) =>
    request(server, "change-identity", {
      cookie: user.cookie,
      body: { username, password: user.password },
    });
  const me = async (user) =>
    (await request(server, "me", { cookie: user.cookie })).data;
  async function edit(user, displayName) {
    const { cookie } = user;
    const { revision } = (await profileRequest(server, "me", { cookie })).data;
    return profileRequest(server, "me", {
      cookie,
      method: "PATCH",
      body: {
        revision,
        edit: {
          displayName,
          bio: "Testprofil",
          avatar: "mathematik",
          banner: "musik",
          accent: "gold",
        },
      },
    });
  }
  return {
    server,
    node,
    db,
    account,
    manage,
    options,
    report,
    find,
    decision,
    change,
    me,
    edit,
  };
}

function forbidden(result) {
  assert.equal(result.status, 400);
  assert.equal(result.code, "NAME_FORBIDDEN");
  assert.equal(result.data, undefined);
}

test(
  "name policy protects registration, login handle and public profile, including rules edited on a second server",
  { timeout },
  async (t) => {
    const { node, db, account, manage, change, me, edit } = await fixture(t);
    const other = await node();
    const register = (username) =>
      request(other, "register", { body: { ...credentials(), username } });
    for (const name of [
      "H1tl3r",
      "H.i.t.l.e.r",
      "Admin",
      "Ｈｉｔｌｅｒ",
      "H!tl3r",
    ])
      forbidden(await register(name));
    assert.equal(await db.user.count(), 0);

    assert.equal((await register("Spieler48200")).status, 202);
    assert.equal((await register("Spieler48200")).status, 202);
    assert.equal(
      await db.user.count({ where: { username: "spieler48200" } }),
      1,
    );
    const player = await account();
    const staff = await account("ADMIN");
    const mod = await account("MODERATOR");
    forbidden(await change(player, "GameMaster"));
    forbidden(await edit(player, "H\u200bitler"));
    forbidden(await edit(player, "System"));
    assert.equal((await me(player)).username, player.username);
    assert.equal((await me(player)).displayName, player.username);
    assert.equal((await edit(player, "Léonie d’Azur")).status, 200);
    assert.equal((await me(player)).displayName, "Léonie d’Azur");
    assert.equal((await edit(staff, "Administrator")).status, 200);
    forbidden(await edit(staff, "H1tler"));

    assert.equal((await manage(null, "cases")).status, 401);
    assert.equal((await manage(player, "cases")).status, 403);
    assert.equal((await manage(player, "history/" + staff.id)).status, 403);
    assert.equal((await manage(mod, "rules")).status, 403);
    const term = "orionneedle";
    const rule = { term, kind: "PART", enabled: true, reason };
    assert.equal((await manage(mod, "rules", rule)).status, 403);
    assert.equal((await manage(staff, "rules", rule)).status, 201);
    const { items } = (await manage(staff, "rules")).data;
    assert.ok(items.some((row) => row.term === term && row.kind === "PART"));
    forbidden(await register(term + "one"));
    assert.equal(
      (
        await manage(staff, "rules", {
          ...rule,
          kind: "ALLOW",
          term: term + "one",
        })
      ).status,
      201,
    );
    assert.equal((await register(term + "one")).status, 202);
    forbidden(await register(term + "two"));
    assert.equal(
      (await manage(staff, "rules", { ...rule, enabled: false })).status,
      201,
    );
    assert.equal((await register(term + "two")).status, 202);
    assert.equal(
      await db.user.count({ where: { username: { startsWith: term } } }),
      2,
    );
    await db.authenticationSession.updateMany({
      where: { userId: staff.id },
      data: { factorVerifiedAt: new Date(0) },
    });
    assert.equal((await manage(staff, "rules", rule)).status, 403);
  },
);

test(
  "independent verified reports raise priority without punishment, moderator decisions race safely and undo restores the same owner",
  { timeout },
  async (t) => {
    const { db, account, manage, options, report, find, decision, me } =
      await fixture(t);
    const target = await account("PLAYER", true);
    const mod = await account("MODERATOR");
    const reporters = [];
    for (let i = 0; i < 5; i++) reporters.push(await account());
    const first = reporters[0];
    const { nameVersion, username, displayName } = await options(first, target);
    assert.equal(username, target.username);
    assert.equal(displayName, target.username);
    assert.ok(Number.isInteger(nameVersion));
    assert.equal((await report(target, target, nameVersion)).status, 400);
    assert.equal(
      (await report(first, target, nameVersion, { reporterId: mod.id })).status,
      400,
    );
    assert.equal(
      (await report(first, target, nameVersion, { username: "H1tler" })).status,
      400,
    );
    assert.equal((await report(first, target, nameVersion + 1)).status, 409);
    assert.equal((await report(first, target, nameVersion)).status, 201);
    assert.equal((await options(first, target)).namePending, true);
    assert.equal((await report(first, target, nameVersion)).status, 409);
    const spammer = reporters[1];
    for (let i = 1; i < 5; i++) {
      assert.equal(
        (await report(reporters[i], target, nameVersion)).status,
        201,
      );
      const pending = await find(mod, target);
      assert.equal(pending.reportCount, i + 1);
      assert.equal(pending.priority, i === 4 ? 2 : i >= 2 ? 1 : 0);
      assert.equal(pending.status, "OPEN");
      assert.ok(!JSON.stringify(pending).includes(first.id));
    }
    for (let i = 0; i < 4; i++)
      assert.equal((await report(spammer, target, nameVersion)).status, 409);
    assert.equal((await report(spammer, target, nameVersion)).status, 429);
    assert.equal((await me(target)).username, target.username);
    assert.equal((await me(target)).nameChange, undefined);
    const current = await find(mod, target);
    assert.equal(current.version, nameVersion);
    assert.equal(
      (await decision(first, current, "confirm", "BOTH")).status,
      403,
    );
    const verdicts = await Promise.all([
      decision(mod, current, "confirm", "BOTH"),
      decision(mod, current, "confirm", "BOTH"),
    ]);
    assert.deepEqual(verdicts.map((r) => r.status).sort(), [201, 409]);
    assert.equal(await find(mod, target), undefined);
    const renamed = await find(mod, target, true);
    assert.equal(renamed.status, "RENAMED");
    assert.equal(renamed.canUndo, true);
    assert.match((await me(target)).username, /^spieler\d+$/);
    assert.equal((await decision(mod, renamed, "undo")).status, 201);
    const restored = await me(target);
    assert.equal(restored.id, target.id);
    assert.equal(restored.username, target.username);
    assert.equal(restored.displayName, target.username);
    assert.equal(restored.nameChange, undefined);
    assert.equal((await find(mod, target, true)).status, "UNDONE");
    const history = (await manage(mod, "history/" + target.id)).data.items;
    assert.deepEqual(history.map((h) => h.kind).sort(), ["MODERATOR", "UNDO"]);
    assert.ok(
      history.every((h) => h.moderatorId === mod.id && h.reason === reason),
    );
    assert.equal(
      await db.usernameClaim.count({
        where: { userId: target.id, name: target.username },
      }),
      1,
    );
  },
);

test(
  "changed names invalidate old reports and decisions, dismissal prevents duplicate reports",
  { timeout },
  async (t) => {
    const { server, db, account, options, report, find, decision, me, edit } =
      await fixture(t);
    const target = await account("PLAYER", true);
    const reporter = await account();
    const staff = await account("MODERATOR");
    const { nameVersion } = await options(reporter, target);
    assert.equal((await report(reporter, target, nameVersion)).status, 201);
    const stale = await find(staff, target);
    assert.equal((await edit(target, "Horizon Bleu")).status, 200);
    assert.equal(
      (await decision(staff, stale, "confirm", "DISPLAY")).status,
      409,
    );
    assert.equal((await report(reporter, target, nameVersion)).status, 409);
    const updated = await options(reporter, target);
    assert.ok(updated.nameVersion > nameVersion);
    assert.equal(updated.namePending, false);
    assert.equal(
      (await report(reporter, target, updated.nameVersion)).status,
      201,
    );
    const current = await find(staff, target);
    assert.equal(current.displayName, "Horizon Bleu");
    assert.equal(current.reportCount, 1);
    // An old report remains tied to its version for deduplication but must
    // not push two current reports over the 7-day threshold.
    await db.nameReport.updateMany({
      where: { caseId: current.id },
      data: { createdAt: new Date(Date.now() - 8 * 86_400_000) },
    });
    for (let i = 0; i < 3; i++) {
      assert.equal(
        (await report(await account(), target, updated.nameVersion)).status,
        201,
      );
      assert.equal((await find(staff, target)).priority, i === 2 ? 1 : 0);
    }
    const latest = await find(staff, target);
    assert.equal((await decision(staff, latest, "reject")).status, 201);
    assert.equal(
      (await report(reporter, target, updated.nameVersion)).status,
      409,
    );
    assert.equal((await me(target)).displayName, "Horizon Bleu");
    const suspended = await account();
    await db.user.update({
      where: { id: suspended.id },
      data: { status: "SUSPENDED" },
    });
    assert.equal(
      (await report(suspended, target, updated.nameVersion)).status,
      401,
    );
    assert.equal(
      (
        await profileRequest(server, "me/delete-account", {
          method: "POST",
          cookie: target.cookie,
          body: { password: target.password, confirmation: "KONTO LÖSCHEN" },
        })
      ).status,
      200,
    );
    assert.equal(
      await db.nameHistory.count({ where: { targetId: target.id } }),
      0,
    );
    assert.equal(
      await db.nameCase.count({ where: { targetId: target.id } }),
      0,
    );
    assert.equal(await db.nameReport.count(), 0);
  },
);

test(
  "concurrent reports of an existing blocked name trigger one neutral rename, preserve player data and grant a free replacement",
  { timeout },
  async (t) => {
    const {
      node,
      db,
      account,
      options,
      report,
      find,
      manage,
      decision,
      me,
      change,
    } = await fixture(t);
    const secondServer = await node();
    const target = await account("PLAYER", true);
    const a = await account(),
      b = await account();
    const staff = await account("MODERATOR");
    const userId = target.id;
    const oldName = "h1tl3r";
    // Existing account predating the filter, never a production account.
    await db.user.update({
      where: { id: userId },
      data: {
        username: oldName,
        profile: { update: { displayName: oldName } },
        coreRating: { create: { value: 1214, matches: 13 } },
        coins: {
          create: [
            { reference: "game:fixture", amount: 350 },
            { reference: "item:fixture", amount: -100 },
          ],
        },
        equipment: { create: { slot: "suit", item: "fixture" } },
        coreRequests: {
          create: {
            id: [userId, a.id].sort().join(":"),
            recipientId: a.id,
            accepted: true,
          },
        },
      },
    });
    const seatId = randomUUID();
    await db.quizshowRoom.create({
      data: {
        code: "ABCDEF",
        hostSeat: seatId,
        language: "de",
        phase: "LOBBY",
        state: {},
        expiresAt: new Date(Date.now() + 600_000),
        seats: {
          create: {
            id: seatId,
            userId,
            name: oldName,
            avatar: "fixture",
            seenAt: new Date(),
          },
        },
      },
    });
    const playerData = () =>
      db.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          emailVerified: true,
          coreRating: true,
          coins: { orderBy: { reference: "asc" } },
          equipment: true,
          coreRequests: true,
          secondFactor: { select: { userId: true } },
        },
      });
    const baseline = await playerData();
    const { nameVersion } = await options(a, target);
    const reports = await Promise.all([
      report(a, target, nameVersion),
      report(b, target, nameVersion, {}, secondServer),
    ]);
    assert.deepEqual(reports.map((r) => r.status).sort(), [201, 409]);
    const after = await me(target);
    assert.equal(after.id, userId);
    assert.match(after.username, /^spieler\d+$/);
    assert.equal(after.displayName.toLowerCase(), after.username);
    assert.equal(after.nameChange, "BOTH");
    const activeSeat = await db.quizshowSeat.findUniqueOrThrow({
      where: { id: seatId },
    });
    assert.equal(activeSeat.name, after.displayName);
    const resolved = await find(staff, target, true);
    assert.equal(resolved.status, "RENAMED");
    assert.equal(resolved.username, oldName);
    const history = await manage(staff, "history/" + userId);
    assert.equal(history.data.items.length, 1);
    const [automatic] = history.data.items;
    assert.equal(automatic.kind, "AUTO");
    assert.equal(automatic.moderatorId, null);
    assert.ok(automatic.rule);
    assert.equal(automatic.oldUsername, oldName);
    assert.equal(automatic.newUsername, after.username);
    assert.deepEqual(await playerData(), baseline);

    forbidden(await change(target, "Moderator"));
    assert.equal((await me(target)).nameChange, "BOTH");
    const replacement = credentials().username;
    assert.equal((await change(target, replacement)).status, 200);
    const final = await me(target);
    assert.equal(final.username, replacement);
    assert.equal(final.nameChange, undefined);
    assert.equal((await decision(staff, resolved, "undo")).status, 409);
    assert.equal((await me(target)).username, replacement);
    assert.deepEqual(await playerData(), baseline);
  },
);

test(
  "parallel players cannot claim the same login, display-only decisions preserve logins and repeated scans respect a reversal",
  { timeout },
  async (t) => {
    const {
      db,
      account,
      change,
      me,
      edit,
      manage,
      report,
      options,
      decision,
      find,
    } = await fixture(t);
    const first = await account("PLAYER", true),
      second = await account("PLAYER", true);
    const login = "SeaGull" + credentials().username.slice(-7);
    const attempts = await Promise.all([
      change(first, login),
      change(second, login.toLowerCase()),
    ]);
    assert.deepEqual(attempts.map((a) => a.status).sort(), [200, 409]);
    const winner = attempts[0].status === 200 ? first : second;
    const other = winner === first ? second : first;
    const current = await me(winner);
    assert.equal(current.username, login.toLowerCase());
    assert.equal(
      current.displayName,
      winner === first ? login : login.toLowerCase(),
    );
    assert.equal((await me(other)).username, other.username);
    const mod = await account("MODERATOR");
    assert.equal((await edit(winner, "Polar Star")).status, 200);
    const staff = await account("ADMIN");
    const rule = {
      term: "polar star",
      kind: "COMBINATION",
      enabled: true,
      reason: "Restricted name fixture",
    };
    assert.equal((await manage(staff, "rules", rule)).status, 201);
    const before = await options(other, winner);
    assert.equal((await report(other, winner, before.nameVersion)).status, 201);
    const automatic = await me(winner);
    assert.equal(automatic.nameChange, "DISPLAY");
    assert.equal(automatic.username, current.username);
    const old = await find(mod, winner, true);
    assert.equal((await decision(mod, old, "undo")).status, 201);
    assert.equal((await me(winner)).displayName, "Polar Star");
    const { policy } = await import("../apps/server/dist/names/policy.js");
    const { checkExisting } =
      await import("../apps/server/dist/names/store.js");
    const version = (await options(other, winner)).nameVersion;
    assert.equal((await report(other, winner, version)).status, 201);
    assert.equal((await report(other, winner, version)).status, 409);
    assert.equal(await find(mod, winner), undefined);
    const snapshot = await policy(db);
    const action = await db.$transaction((tx) =>
      checkExisting(tx, winner.id, version, true, snapshot.hash),
    );
    assert.equal(action.action, "SKIP");
    assert.equal((await me(winner)).displayName, "Polar Star");
    assert.equal((await edit(winner, "Polar Star")).status, 200);
    assert.equal((await edit(winner, "Cedar Tree")).status, 200);
    forbidden(await edit(winner, "Polar Star"));
  },
);
