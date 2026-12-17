import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  authEnvironment,
  credentials,
  registerVerified,
  request,
} from "./auth-fixture.mjs";
import { loginCookie } from "./profile-fixture.mjs";
import {
  token,
  factorFor,
  saveFactor,
  loginWithFactor,
} from "./factor-fixture.mjs";
import { bootstrapFirstAdmin } from "../scripts/first-admin.mjs";

async function fixture(t) {
  const env = await authEnvironment(t),
    {
      server,
      database: { db },
    } = env;
  const user = credentials();
  await registerVerified(server, user);
  const { id } = await db.user.findUniqueOrThrow({
    where: { username: user.username },
  });
  // Leave two fresh TOTP steps for the two admin sessions below.
  if (Date.now() % 30000 > 28500)
    await new Promise((resolve) => setTimeout(resolve, 1550));
  const initial = (
    await loginWithFactor(server, {
      firstOffset: -1,
      body: { identity: user.email, password: user.password },
    })
  ).cookie;
  await assert.rejects(
    bootstrapFirstAdmin(db, user.username, randomUUID(), "Isolierter Test"),
  );
  await bootstrapFirstAdmin(db, user.username, id, "Isolierter Test");
  assert.equal((await request(server, "me", { cookie: initial })).status, 401);
  const cookie = await loginCookie(server, user);
  const post = (session, body, at = server) =>
    request(at, "factor", { cookie: session, body });
  return { ...env, db, user, id, cookie, post };
}

test(
  "factor: account-bound setup, replay, encryption, separate sessions and distributed throttling",
  { timeout: 100000 },
  async (t) => {
    const { server, db, user, id, cookie, post, node } = await fixture(t);
    const other = await node();
    const admin = (c) =>
      fetch(server.base + "/api/v1/admin/dashboard", {
        headers: { Cookie: c },
      });
    assert.equal((await admin(cookie)).status, 200);
    assert.equal(
      (await post(cookie, { action: "setup", password: "incorrect" })).status,
      401,
    );
    const init = await post(cookie, {
      action: "setup",
      password: user.password,
      code: factorFor(user.username).recoveryCodes.pop(),
    });
    assert.equal(init.status, 201);
    const secret = init.data.secret;
    const second = await loginCookie(other, user);
    assert.equal(
      (await post(second, { action: "confirm", code: token(secret) })).status,
      401,
    );
    assert.equal(
      (await post(cookie, { action: "confirm", code: token(secret, -4) }))
        .status,
      401,
    );
    const first = token(secret, -1);
    const result = await post(cookie, { action: "confirm", code: first });
    assert.equal(result.status, 201);
    const codes = result.data.recoveryCodes;
    saveFactor(
      user.username,
      secret,
      codes,
      Math.floor(Date.now() / 30000) - 1,
    );
    assert.equal(new Set(codes).size, 10);
    const stored = await db.secondFactor.findUniqueOrThrow({
      where: { userId: id },
    });
    assert.ok(!stored.secret.includes(secret) && !stored.pending);
    assert.ok(codes.every((c) => !stored.recoveryHashes.includes(c)));
    assert.equal((await admin(cookie)).status, 401);
    assert.equal((await admin(second)).status, 401);
    assert.equal((await admin(result.cookie)).status, 200);
    const challenge = result.cookie;
    assert.equal(
      (await post(challenge, { action: "verify", code: first }, other)).status,
      401,
    );
    const fresh = token(secret);
    const concurrent = await Promise.all([
      post(challenge, { action: "verify", code: fresh }, other),
      post(challenge, { action: "verify", code: fresh }),
    ]);
    assert.deepEqual(concurrent.map((r) => r.status).sort(), [201, 401]);
    const verified = concurrent.find((r) => r.status === 201).cookie;
    assert.equal((await admin(verified)).status, 200);
    const invalid = [0, 1, 2, 3, 4]
      .map((x) => String(x).padStart(6, "0"))
      .find((c) => ![-1, 0, 1].map((s) => token(secret, s)).includes(c));
    let limited = false;
    for (let n = 0; n < 12; n++) {
      const attempt = await post(
        verified,
        { action: "verify", code: invalid },
        n % 2 ? other : server,
      );
      if (attempt.status === 429) {
        limited = true;
        break;
      }
      assert.equal(attempt.status, 401);
    }
    assert.ok(limited);
    const marked = await db.authenticationSession.findFirstOrThrow({
      where: { userId: id, verifiedRole: "ADMIN" },
      orderBy: { factorVerifiedAt: "desc" },
    });
    await db.authenticationSession.update({
      where: { id: marked.id },
      data: { factorVerifiedAt: new Date(Date.now() - 9 * 3600000) },
    });
    assert.equal((await admin(verified)).status, 403);
    await db.authenticationSession.update({
      where: { id: marked.id },
      data: { factorVerifiedAt: new Date() },
    });
    await db.user.update({ where: { id }, data: { role: "EDITOR" } });
    assert.equal((await admin(verified)).status, 403);
  },
);

test(
  "factor: single-use recovery, renewal, replacement, foreign accounts and revocation",
  { timeout: 90000 },
  async (t) => {
    const { server, db, user, id, cookie, post } = await fixture(t);
    const init = await post(cookie, {
      action: "setup",
      password: user.password,
      code: factorFor(user.username).recoveryCodes.pop(),
    });
    const first = await post(cookie, {
      action: "confirm",
      code: token(init.data.secret, -1),
    });
    assert.equal(first.status, 201);
    const initialCodes = first.data.recoveryCodes;
    const challenge = first.cookie;
    const unlock = await post(challenge, {
      action: "verify",
      code: initialCodes[0],
    });
    assert.equal(unlock.status, 201);
    assert.equal(
      (await post(unlock.cookie, { action: "verify", code: initialCodes[0] }))
        .status,
      401,
    );
    const renew = await post(unlock.cookie, {
      action: "renew",
      password: user.password,
      code: initialCodes[1],
    });
    assert.equal(renew.status, 201);
    assert.equal(
      (await post(renew.cookie, { action: "verify", code: initialCodes[2] }))
        .status,
      401,
    );
    const foreign = credentials();
    await registerVerified(server, foreign);
    const outsider = await loginCookie(server, foreign);
    assert.equal(
      (
        await post(outsider, {
          action: "verify",
          code: renew.data.recoveryCodes[0],
        })
      ).status,
      401,
    );
    const next = await post(renew.cookie, {
      action: "setup",
      password: user.password,
      code: factorFor(user.username).recoveryCodes.pop(),
      code: renew.data.recoveryCodes[0],
    });
    assert.equal(next.status, 201);
    const changed = await post(renew.cookie, {
      action: "confirm",
      code: token(next.data.secret),
    });
    assert.equal(changed.status, 201);
    assert.equal(
      (
        await post(changed.cookie, {
          action: "verify",
          code: renew.data.recoveryCodes[1],
        })
      ).status,
      401,
    );
    await request(server, "logout", { cookie: changed.cookie, body: {} });
    assert.equal(
      (await request(server, "factor", { cookie: changed.cookie })).status,
      401,
    );
    const events = await db.securityEvent.findMany({ where: { userId: id } });
    assert.ok(events.some((e) => e.type === "factor.verify.recovery"));
    assert.ok(events.some((e) => e.type === "factor.renew.recovery"));
  },
);

test("bootstrap rejects an unverified local account without consuming first access", async (t) => {
  const {
    database: { db },
    server,
  } = await authEnvironment(t);
  const u = credentials();
  await request(server, "register", { body: u });
  const { id } = await db.user.findUniqueOrThrow({
    where: { username: u.username },
  });
  await assert.rejects(
    bootstrapFirstAdmin(db, u.username, id, "Isolierter Test"),
  );
  assert.equal(
    await db.adminAuditEvent.count({ where: { action: "bootstrap" } }),
    0,
  );
});
