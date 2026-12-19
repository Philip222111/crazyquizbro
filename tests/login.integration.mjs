import test from "node:test";
import assert from "node:assert/strict";
import {
  authEnvironment,
  credentials,
  request,
  mailCode,
} from "./auth-fixture.mjs";

test("pending registration: cooldown, attempts, correction, resumed registration and one-use verification", async (t) => {
  const {
    server,
    node,
    database: { db },
  } = await authEnvironment(t);
  const input = credentials();
  const { email, password } = input;
  const call = (path, body) => request(server, path, { body });
  const created = await call("register", input);
  assert.equal(created.status, 202);
  assert.equal(created.cookie, undefined);
  const first = await mailCode(email);
  const read = () =>
    db.authenticationToken.findFirstOrThrow({
      where: { user: { username: input.username } },
    });
  const initial = await read();
  assert.equal(initial.attempts, 0);
  assert.equal(+initial.expiresAt - +initial.sentAt, 600000);
  await call("resend-verification", { email });
  assert.equal((await read()).tokenHash, initial.tokenHash);
  for (let n = 0; n < 5; n++)
    assert.equal(
      (
        await call("verify-email", {
          email,
          code: first === "000000" ? "000001" : "000000",
        })
      ).status,
      400,
    );
  assert.equal((await read()).attempts, 5);
  assert.equal(
    (await call("verify-email", { email, code: first })).status,
    400,
  );
  const newEmail = credentials().email;
  assert.equal(
    (await call("correct-email", { email, newEmail, password: "wrong" }))
      .status,
    401,
  );
  assert.equal(
    (await call("correct-email", { email, newEmail, password })).status,
    202,
  );
  const code = await mailCode(newEmail);
  const resumed = await node();
  const attempts = await Promise.all(
    [resumed, server].map((at) =>
      request(at, "verify-email", { body: { email: newEmail, code } }),
    ),
  );
  assert.deepEqual(attempts.map((x) => x.status).sort(), [200, 400]);
  assert.equal(await db.authenticationSession.count(), 0);
  assert.equal(
    await db.user.count({ where: { email: newEmail, emailVerified: true } }),
    1,
  );
  assert.equal(await db.user.count({ where: { email } }), 0);
});

import { registerVerified, mailLink, linkToken } from "./auth-fixture.mjs";
import { token } from "./factor-fixture.mjs";
import { profileRequest } from "./profile-fixture.mjs";

test("a password only opens a short login challenge, never a session, across two processes", async (t) => {
  const {
    server,
    node,
    database: { db },
  } = await authEnvironment(t);
  const user = credentials();
  await registerVerified(server, user);
  const begin = () =>
    request(server, "login", {
      body: { identity: user.email, password: user.password, remember: true },
    });
  const complete = (at, step, code) =>
    request(at, "login/complete", {
      cookie: step.cookie,
      body: { challenge: step.data.challenge, code },
    });
  const abandoned = await begin();
  assert.equal(abandoned.data.step, "setup");
  assert.match(abandoned.cookie, /^mindclash_session-proof=/);
  assert.equal(await db.authenticationSession.count(), 0);
  assert.equal(await db.secondFactor.count(), 0);
  assert.equal(
    (await request(server, "me", { cookie: abandoned.cookie })).status,
    401,
  );
  assert.equal(
    (await profileRequest(server, "me", { cookie: abandoned.cookie })).status,
    401,
  );
  const credential = await db.loginChallenge.findFirstOrThrow();
  assert.ok(!credential.setup.includes(abandoned.data.secret));
  await db.loginChallenge.update({
    where: { id: credential.id },
    data: { expiresAt: new Date(0) },
  });
  assert.equal(
    (await complete(server, abandoned, token(abandoned.data.secret))).status,
    401,
  );
  const first = await begin();
  const second = await node();
  const code = token(first.data.secret);
  const race = await Promise.all(
    [server, second].map((at) => complete(at, first, code)),
  );
  assert.deepEqual(race.map((x) => x.status).sort(), [200, 401]);
  const ok = race.find((x) => x.status === 200);
  assert.equal(new Set(ok.data.recoveryCodes).size, 10);
  // Cancelling just the second-factor dialog on another node must neither
  // spend a recovery code nor invalidate an already completed login.
  const cancelled = await begin();
  assert.equal(
    (await request(second, "logout", { body: {}, cookie: cancelled.cookie }))
      .status,
    200,
  );
  assert.equal(
    await db.loginChallenge.count({ where: { id: cancelled.data.challenge } }),
    0,
  );
  assert.equal(
    (await complete(server, cancelled, ok.data.recoveryCodes[0])).status,
    401,
  );
  assert.match(ok.headers.getSetCookie()[0], /Max-Age=2592000/);
  assert.equal(
    (await request(second, "me", { cookie: ok.cookie })).status,
    200,
  );
  const follow = await begin();
  assert.equal(follow.data.step, "verify");
  assert.equal(follow.data.secret, undefined);
  assert.equal((await complete(second, follow, code)).status, 401);
  assert.equal(
    (await complete(second, follow, token(first.data.secret, -4))).status,
    401,
  );
  const backup = ok.data.recoveryCodes[0];
  const attempts = await Promise.all(
    [server, second].map((at) => complete(at, follow, backup)),
  );
  assert.deepEqual(attempts.map((result) => result.status).sort(), [200, 401]);
  const recovered = attempts.find((result) => result.status === 200);
  assert.equal(
    (await db.secondFactor.findFirstOrThrow()).recoveryHashes.length,
    9,
  );
  assert.equal(recovered.status, 200);
  assert.equal(recovered.data.recoveryCodes, undefined);
  assert.equal(
    (await request(second, "me", { cookie: ok.cookie })).status,
    401,
  );
  const pending = await begin();
  assert.equal((await complete(server, pending, backup)).status, 401);
  await request(server, "forgot-password", { body: { email: user.email } });
  const reset = linkToken(await mailLink(user.email, "/reset-password"));
  user.password = credentials().password;
  const changed = await request(server, "reset-password", {
    body: {
      password: user.password,
      confirmPassword: user.password,
      token: reset,
    },
  });
  assert.equal(changed.status, 200);
  assert.equal(
    (await complete(second, pending, ok.data.recoveryCodes[1])).status,
    401,
  );
  assert.equal(await db.authenticationSession.count(), 0);
  assert.equal((await begin()).data.step, "verify");
  assert.equal(await db.secondFactor.count(), 1);
});

test("failed proofs are counted across retries and a legacy password-only session cannot play", async (t) => {
  const {
    server,
    database: { db },
  } = await authEnvironment(t);
  const input = credentials();
  await registerVerified(server, input);
  const step = await request(server, "login", {
    body: { identity: input.email, password: input.password },
  });
  const { secret, challenge } = step.data;
  const invalid = ["000000", "000001", "000002", "000003"].find(
    (code) => ![-1, 0, 1].some((n) => token(secret, n) === code),
  );
  const confirm = (code) =>
    request(server, "login/complete", {
      cookie: step.cookie,
      body: { challenge, code },
    });
  for (let n = 0; n < 5; n++)
    assert.equal((await confirm(invalid)).status, 401);
  assert.equal((await confirm(token(secret))).status, 401);
  assert.equal(
    (await db.loginChallenge.findUniqueOrThrow({ where: { id: challenge } }))
      .attempts,
    5,
  );
  assert.equal(await db.authenticationSession.count(), 0);
  const { randomBytes, createHash } = await import("node:crypto");
  const raw = randomBytes(32).toString("base64url");
  const user = await db.user.findUniqueOrThrow({
    where: { email: input.email },
  });
  await db.authenticationSession.create({
    data: {
      userId: user.id,
      remembered: false,
      tokenHash: createHash("sha256").update(raw).digest("hex"),
      expiresAt: new Date(Date.now() + 60000),
    },
  });
  assert.equal(
    (await request(server, "me", { cookie: "mindclash_session=" + raw }))
      .status,
    401,
  );
});

test("a restart preserves verification, password proof and active session but logout revokes it", async (t) => {
  const { server, node } = await authEnvironment(t);
  const user = credentials();
  const { email, password } = user;
  await request(server, "register", { body: user });
  const code = await mailCode(email);
  await server.close();
  const afterMail = await node();
  assert.equal(
    (await request(afterMail, "verify-email", { body: { email, code } }))
      .status,
    200,
  );
  const proof = await request(afterMail, "login", {
    body: { identity: email, password },
  });
  await afterMail.close();
  const afterPassword = await node();
  const complete = await request(afterPassword, "login/complete", {
    cookie: proof.cookie,
    body: { challenge: proof.data.challenge, code: token(proof.data.secret) },
  });
  assert.equal(complete.status, 200);
  const { cookie } = complete;
  await afterPassword.close();
  const fresh = await node();
  assert.equal((await request(fresh, "me", { cookie })).status, 200);
  assert.equal(
    (await request(fresh, "logout", { cookie, body: {} })).status,
    200,
  );
  assert.equal((await request(fresh, "me", { cookie })).status, 401);
  const logs = [server, afterMail, afterPassword, fresh]
    .map((p) => p.output())
    .join("");
  for (const sensitive of [
    password,
    code,
    proof.data.secret,
    proof.cookie.split("=")[1],
    cookie.split("=")[1],
    ...complete.data.recoveryCodes,
  ])
    assert.equal(
      logs.includes(sensitive),
      false,
      "credential must not appear in backend logs",
    );
});

test("last recovery code permits one-time renewal and a verified device replacement", async (t) => {
  const {
    server,
    database: { db },
  } = await authEnvironment(t);
  const user = credentials();
  await registerVerified(server, user);
  const begin = () =>
    request(server, "login", {
      body: { identity: user.email, password: user.password },
    });
  const finish = (proof, code) =>
    request(server, "login/complete", {
      cookie: proof.cookie,
      body: { challenge: proof.data.challenge, code },
    });
  const setup = await begin();
  const enrolled = await finish(setup, token(setup.data.secret));
  const factor = await db.secondFactor.findFirstOrThrow();
  await db.secondFactor.update({
    where: { userId: factor.userId },
    data: { recoveryHashes: factor.recoveryHashes.slice(-1) },
  });
  const last = enrolled.data.recoveryCodes.at(-1);
  const restored = await finish(await begin(), last);
  assert.equal(restored.status, 200);
  assert.equal(restored.data.recoveryCodes.length, 10);
  assert.equal((await finish(await begin(), last)).status, 401);
  const replace = (body) =>
    request(server, "factor", { cookie: restored.cookie, body });
  const pending = await replace({
    action: "setup",
    password: user.password,
    code: restored.data.recoveryCodes[0],
  });
  assert.equal(pending.status, 201);
  assert.equal(
    (await db.secondFactor.findFirstOrThrow()).secret,
    factor.secret,
  );
  const confirmed = await replace({
    action: "confirm",
    code: token(pending.data.secret),
  });
  assert.equal(confirmed.status, 201);
  assert.notEqual(
    (await db.secondFactor.findFirstOrThrow()).secret,
    factor.secret,
  );
  assert.equal(
    (await finish(await begin(), restored.data.recoveryCodes[1])).status,
    401,
  );
  assert.equal(
    (await request(server, "me", { cookie: restored.cookie })).status,
    401,
  );
});
