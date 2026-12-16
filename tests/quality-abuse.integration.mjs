import assert from "node:assert/strict";
import { test } from "node:test";
import {
  authEnvironment,
  credentials,
  registerVerified,
} from "./auth-fixture.mjs";
import { loginCookie, profileRequest } from "./profile-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";
import { enroll } from "./factor-fixture.mjs";
import { CORE_PATH } from "../packages/shared/dist/game.js";

test(
  "MC-061 private social reports, independent blocking, appeal scope and deletion",
  { timeout: 100000 },
  async (t) => {
    const env = await authEnvironment(t, undefined, {
      CORE_MULTIPLAYER_ENABLED: "true",
    });
    const { player, editor: target, admin } = await editorialFixture(env);
    const {
      server,
      database: { db },
    } = env;
    const moderator = credentials();
    await registerVerified(server, moderator);
    const staff = await db.user.update({
      where: { username: moderator.username },
      data: { role: "MODERATOR" },
      select: { id: true },
    });
    const mod = await enroll(
      server,
      moderator,
      await loginCookie(server, moderator),
    );
    const send = (who, path, body) =>
      editorialRequest(server, path, { cookie: who.cookie, body });
    const inbox = "/api/v1/admin/moderation/reports";
    const reports = "/api/v1/profiles/" + target.id + "/reports";
    const options = async () => (await send(player, reports + "/options")).data;
    const ticket = {
      reason: "SOCIAL_HARASSMENT",
      detail: "Isolated report context",
    };
    assert.equal((await send({}, reports, ticket)).status, 401);
    assert.equal((await send(target, reports, ticket)).status, 400);
    assert.equal(
      (await send(player, reports, { ...ticket, detail: "x".repeat(401) }))
        .status,
      400,
    );
    assert.equal(
      (await send(player, reports, { ...ticket, matchId: "untrusted" })).status,
      400,
    );
    assert.deepEqual(await options(), {
      available: false,
      pending: false,
      canAppeal: false,
    });
    assert.equal((await send(player, reports, ticket)).status, 404);
    assert.equal(
      (
        await send(target, CORE_PATH + "/friends", {
          userId: player.id,
          action: "request",
        })
      ).status,
      201,
    );
    assert.equal((await options()).available, true);
    const received = await send(player, reports, ticket);
    assert.equal(received.status, 201);
    assert.deepEqual(received.data, { received: true });
    assert.equal((await options()).pending, true);
    assert.equal((await send(player, reports, ticket)).status, 409);
    assert.equal((await send(player, inbox)).status, 403);
    assert.equal((await send(target, inbox)).status, 403);
    const listing = await send(mod, inbox);
    assert.equal(listing.status, 200);
    const [entry] = listing.data.items;
    assert.equal(entry.detail, ticket.detail);
    assert.ok(!JSON.stringify(entry).includes(player.id));
    const read = await send(mod, inbox + "/" + entry.id);
    assert.equal(read.data.profile, null);
    assert.equal(
      (
        await send(player, CORE_PATH + "/friends", {
          userId: target.id,
          action: "block",
        })
      ).status,
      201,
    );
    assert.equal(await db.coreFriendship.count(), 0);
    assert.equal(await db.coreBlock.count(), 1);
    assert.equal((await options()).available, true);
    const decision = {
      action: "reject",
      reason: "Isolated review",
      priority: 1,
      updatedAt: entry.updatedAt,
    };
    assert.equal(
      (await send(mod, inbox + "/" + entry.id, decision)).status,
      201,
    );
    assert.equal((await options()).canAppeal, true);
    const appeal = { ...ticket, reason: "SOCIAL_APPEAL" };
    assert.equal((await send(player, reports, appeal)).status, 201);
    const [caseFile] = (await send(admin, inbox + "?status=OPEN")).data.items;
    assert.equal(caseFile.reason, appeal.reason);
    assert.deepEqual((await send(mod, inbox + "?status=OPEN")).data.items, []);
    const route = inbox + "/" + caseFile.id;
    const answer = { ...decision, updatedAt: caseFile.updatedAt };
    const prior = (await send(admin, route)).data;
    assert.equal(prior.previous.id, entry.id);
    assert.ok(!JSON.stringify(prior).includes(player.id));
    assert.equal(
      (await send(mod, "/api/v1/admin/dashboard")).data.openReports,
      0,
    );
    assert.equal(
      (await send(admin, "/api/v1/admin/dashboard")).data.openReports,
      1,
    );
    assert.equal(
      (await send(target, "/api/v1/admin/dashboard")).data.openReports,
      0,
    );
    assert.equal((await send(mod, route)).status, 404);
    assert.equal((await send(mod, route, answer)).status, 404);
    assert.equal((await send(admin, route, answer)).status, 201);
    assert.equal((await options()).canAppeal, false);
    assert.equal((await send(player, reports, appeal)).status, 404);
    assert.equal(await db.coreBlock.count(), 1);
    const own = (
      await profileRequest(server, "me/export", { cookie: player.cookie })
    ).data;
    assert.equal(own.activity.submittedReports.length, 2);
    assert.ok(
      !JSON.stringify(own.activity.submittedReports).includes(target.id),
    );
    const other = (
      await profileRequest(server, "me/export", { cookie: target.cookie })
    ).data;
    assert.ok(!JSON.stringify(other).includes(ticket.detail));
    assert.deepEqual(other.activity.submittedReports, []);
    await db.profileReport.create({
      data: { targetId: staff.id, reporterId: player.id, ...ticket },
    });
    assert.deepEqual((await send(mod, inbox + "?status=OPEN")).data.items, []);
    const removed = await profileRequest(server, "me/delete-account", {
      method: "POST",
      cookie: player.cookie,
      body: { password: player.password, confirmation: "KONTO LÖSCHEN" },
    });
    assert.equal(removed.status, 200);
    assert.equal(
      await db.profileReport.count({ where: { detail: { not: "" } } }),
      0,
    );
  },
);
