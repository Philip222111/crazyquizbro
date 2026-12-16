import assert from "node:assert/strict";
import { test } from "node:test";
import {
  authEnvironment,
  credentials,
  registerVerified,
  request as authRequest,
} from "./auth-fixture.mjs";
import { enroll } from "./factor-fixture.mjs";
import { loginCookie, profileRequest } from "./profile-fixture.mjs";
import { ORIGIN } from "./realtime-fixture.mjs";
const prefix = "/api/v1/admin/";
const reason = "Isolierte Abnahme";

export async function adminRequest(
  server,
  path,
  { cookie, body, method = body ? "POST" : "GET", csrf = true } = {},
) {
  const url = path.startsWith("/") ? path : prefix + path;
  const res = await fetch(server.base + url, {
    method,
    headers: {
      Origin: ORIGIN,
      ...(csrf ? { "X-Mindclash-Auth": "1" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: (await res.json()).data };
}
export async function adminIdentities(env) {
  const admin = credentials(),
    player = credentials(),
    moderator = credentials(),
    editor = credentials();
  const identities = {};
  for (const [role, user] of Object.entries({
    ADMIN: admin,
    PLAYER: player,
    MODERATOR: moderator,
    EDITOR: editor,
  })) {
    await registerVerified(env.server, user);
    const row = await env.database.db.user.update({
      where: { username: user.username },
      data: { role },
      select: { id: true },
    });
    const initialCookie = await loginCookie(env.server, user);
    identities[role] = {
      ...user,
      id: row.id,
      ...(role==="PLAYER" ? {cookie:initialCookie} : await enroll(env.server,user,initialCookie)),
    };
  }
  return identities;
}
test(
  "administrative permissions, account controls, category hierarchy, reporting and live platform policy",
  { timeout: 100000 },
  async (t) => {
    const env = await authEnvironment(t);
    const { server, database } = env;
    const other = await env.node();
    const { ADMIN, PLAYER, MODERATOR, EDITOR } = await adminIdentities(env);
    const req = (path, options) => adminRequest(server, path, options);
    const as = (user, path, body, method) =>
      req(path, { cookie: user.cookie, body, method });
    const measure = (user, id, action, more = {}) =>
      as(user, "users/" + id + "/actions", {
        action,
        reason,
        password: user.password,
        ...more,
      });
    assert.equal((await req("dashboard")).status, 401);
    assert.equal((await as(PLAYER, "dashboard")).status, 403);
    assert.equal((await as(MODERATOR, "users")).status, 200);
    assert.equal((await as(MODERATOR, "audit-log")).status, 403);
    assert.equal((await as(EDITOR, "users")).status, 403);
    assert.equal((await as(ADMIN, "dashboard")).status, 200);
    assert.equal((await as(ADMIN, "users?page=2")).data.page, 2);
    const result = await as(
      ADMIN,
      "users?role=PLAYER&verified=true&q=" + PLAYER.username,
    );
    assert.equal(result.data.items[0].id, PLAYER.id);
    assert.doesNotMatch(
      JSON.stringify(result),
      /passwordHash|tokenHash|@example\.test/,
    );
    assert.equal((await measure(MODERATOR, ADMIN.id, "suspend")).status, 403);
    assert.equal(
      (await measure(ADMIN, ADMIN.id, "role", { role: "PLAYER" })).status,
      403,
    );
    assert.equal(
      (await measure(MODERATOR, PLAYER.id, "role", { role: "ADMIN" })).status,
      403,
    );
    assert.equal(
      (await measure(ADMIN, PLAYER.id, "suspend", { password: "wrong" }))
        .status,
      401,
    );
    assert.equal(
      (
        await req("users/" + PLAYER.id + "/actions", {
          cookie: ADMIN.cookie,
          body: { action: "revoke", reason, password: ADMIN.password },
          csrf: false,
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await measure(ADMIN, PLAYER.id, "suspend", {
          until: new Date(Date.now() + 60000).toISOString(),
        })
      ).status,
      201,
    );
    assert.equal(
      (await authRequest(other, "me", { cookie: PLAYER.cookie })).status,
      401,
    );
    assert.equal((await measure(ADMIN, PLAYER.id, "restore")).status, 201);
    PLAYER.cookie = await loginCookie(other, PLAYER);
    assert.equal((await measure(MODERATOR, PLAYER.id, "note")).status, 201);
    const detail = await as(ADMIN, "users/" + PLAYER.id);
    assert.ok(
      detail.data.history.some(
        (row) => row.action === "suspend" && row.actorId === ADMIN.id,
      ),
    );
    assert.ok(
      (await as(ADMIN, "audit-log?action=suspend")).data.items[0].requestId,
    );
    const rejected = await as(ADMIN, "audit-log?result=REJECTED");
    assert.ok(
      rejected.data.items.some(
        (event) => event.reason === "INVALID_CREDENTIALS",
      ),
    );
    assert.doesNotMatch(JSON.stringify(rejected), /passwordHash|tokenHash/);
    assert.equal((await as(ADMIN, "users/not-a-uuid")).status, 400);
    const prefixSlug = "test-" + PLAYER.username.replaceAll("_", "-");
    const category = {
      name: "Testthema",
      slug: prefixSlug,
      description: "Isolierte Kategorie",
      parentId: null,
      sortOrder: 0,
      active: true,
      iconRef: "globe",
      themeColor: "#bba5ff",
      reason,
    };
    assert.equal((await as(MODERATOR, "categories", category)).status, 403);
    const root = await as(EDITOR, "categories", category);
    assert.equal(root.status, 201);
    const child = await as(EDITOR, "categories", {
      ...category,
      slug: prefixSlug + "-child",
      parentId: root.data.id,
    });
    assert.equal(child.status, 201);
    assert.equal(
      (
        await as(
          EDITOR,
          "categories/" + root.data.id,
          { ...category, parentId: child.data.id },
          "PATCH",
        )
      ).status,
      400,
    );
    assert.equal(
      (
        await as(
          EDITOR,
          "categories/" + root.data.id,
          { ...category, active: false },
          "PATCH",
        )
      ).status,
      409,
    );
    assert.equal((await req("/api/v1/categories/" + root.data.id)).status, 200);
    assert.equal(
      (await as(EDITOR, "categories/" + child.data.id + "/archive", { reason }))
        .status,
      201,
    );
    assert.equal(
      (await as(EDITOR, "categories/" + root.data.id + "/archive", { reason }))
        .status,
      201,
    );
    assert.equal((await req("/api/v1/categories/" + root.data.id)).status, 404);
    assert.equal((await as(EDITOR, "questions?status=DRAFT")).status, 200);
    assert.equal((await as(EDITOR, "content-health")).status, 200);
    await database.db.userSettings.update({
      where: { userId: PLAYER.id },
      data: { profileVisibility: "PUBLIC", showBio: true },
    });
    await database.db.playerProfile.update({
      where: { userId: PLAYER.id },
      data: { bio: "Testbeschreibung" },
    });
    const reportPath = "/api/v1/profiles/" + PLAYER.id + "/reports";
    const report = { reason: "BIO", detail: "Testmeldung" };
    assert.equal((await as(EDITOR, reportPath, report)).status, 201);
    assert.equal((await as(EDITOR, reportPath, report)).status, 409);
    const entry = (await as(MODERATOR, "moderation/reports?status=OPEN")).data
      .items[0];
    assert.equal(entry.reporterId, undefined);
    const decision = {
      action: "resolve",
      reason,
      priority: 1,
      remove: "bio",
      updatedAt: entry.updatedAt,
    };
    const decisions = await Promise.all([
      as(MODERATOR, "moderation/reports/" + entry.id, decision),
      as(MODERATOR, "moderation/reports/" + entry.id, decision),
    ]);
    assert.deepEqual(decisions.map((r) => r.status).sort(), [201, 409]);
    assert.equal(
      (await profileRequest(other, PLAYER.username)).data.bio,
      undefined,
    );
    const announcement = {
      title: "CI-Testhinweis",
      message: "Testnachricht",
      kind: "INFO",
      priority: 1,
      status: "PUBLISHED",
      startsAt: null,
      endsAt: null,
      reason,
    };
    assert.equal(
      (
        await as(ADMIN, "announcements", {
          ...announcement,
          title: "<b>Unsicher</b>",
        })
      ).status,
      400,
    );
    const published = await as(ADMIN, "announcements", announcement);
    assert.equal(published.status, 201);
    assert.equal(
      (await req("/api/v1/platform")).data.announcements[0].title,
      announcement.title,
    );
    assert.equal(
      (
        await as(
          ADMIN,
          "announcements/" + published.data.id,
          { ...announcement, status: "ARCHIVED" },
          "PATCH",
        )
      ).status,
      200,
    );
    assert.equal((await req("/api/v1/platform")).data.announcements.length, 0);
    const control = (key, enabled, extra = {}) =>
      as(
        ADMIN,
        "settings",
        { key, enabled, reason, password: ADMIN.password, ...extra },
        "PATCH",
      );
    assert.equal((await control("publicProfiles", false)).status, 200);
    assert.equal((await profileRequest(other, PLAYER.username)).status, 404);
    assert.equal((await control("registrations", false)).status, 200);
    assert.equal(
      (await authRequest(other, "register", { body: credentials() })).status,
      503,
    );
    const maintenance = { message: "Wartung während der Abnahme", until: null };
    assert.equal((await control("maintenance", true, maintenance)).status, 200);
    assert.equal((await adminRequest(other, "/api/v1/categories")).status, 503);
    assert.equal((await as(ADMIN, "settings")).status, 200);
    assert.equal((await req("/api/v1/platform")).data.maintenance, true);
    assert.equal(
      (await control("maintenance", false, maintenance)).status,
      200,
    );
    assert.equal((await adminRequest(other, "/api/v1/categories")).status, 200);
  },
);

test(
  "concurrent role changes preserve an active administrator and audit failures roll back account changes",
  { timeout: 80000 },
  async (t) => {
    const env = await authEnvironment(t);
    const server = env.server;
    const other = await env.node();
    const { ADMIN, PLAYER } = await adminIdentities(env);
    const second = credentials();
    await registerVerified(server, second);
    const secondId = (
      await env.database.db.user.update({
        where: { username: second.username },
        data: { role: "ADMIN" },
        select: { id: true },
      })
    ).id;
    const {cookie:secondCookie} = await enroll(other,second,await loginCookie(other,second));
    await env.database.db
      .$executeRaw`ALTER TABLE "AdminAuditEvent" ADD CONSTRAINT isolated_audit_failure CHECK(reason <> 'Abbruchtest')`;
    const invalid = await adminRequest(
      server,
      "users/" + PLAYER.id + "/actions",
      {
        cookie: ADMIN.cookie,
        body: {
          action: "suspend",
          reason: "Abbruchtest",
          password: ADMIN.password,
        },
      },
    );
    assert.ok(invalid.status >= 400, "audit write must fail");
    const active = await env.database.db.user.findUnique({
      where: { id: PLAYER.id },
      select: { status: true },
    });
    assert.equal(active.status, "ACTIVE");
    assert.equal(
      (await authRequest(other, "me", { cookie: PLAYER.cookie })).status,
      200,
    );
    const results = await Promise.all([
      adminRequest(server, "users/" + secondId + "/actions", {
        cookie: ADMIN.cookie,
        body: {
          action: "role",
          role: "PLAYER",
          password: ADMIN.password,
          reason,
        },
      }),
      adminRequest(other, "users/" + ADMIN.id + "/actions", {
        cookie: secondCookie,
        body: {
          action: "role",
          role: "PLAYER",
          password: second.password,
          reason,
        },
      }),
    ]);
    assert.equal(results.filter((result) => result.status === 201).length, 1);
    assert.equal(
      await env.database.db.user.count({
        where: { role: "ADMIN", status: "ACTIVE" },
      }),
      1,
    );
    assert.equal(
      await env.database.db.adminAuditEvent.count({
        where: { action: "role" },
      }),
      1,
    );
  },
);
