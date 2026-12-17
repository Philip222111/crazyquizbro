import assert from "node:assert/strict";
import { test } from "node:test";
import {
  authEnvironment,
  credentials,
  registerVerified,
  request,
  mailLink,
  linkToken,
} from "./auth-fixture.mjs";
import { loginCookie, profileRequest } from "./profile-fixture.mjs";
import { until } from "./realtime-fixture.mjs";
import { renameFixture, takeCode } from "./factor-fixture.mjs";

test("old names remain reserved and resolve with current privacy", async (t) => {
  const { server, database } = await authEnvironment(t);
  const owner = credentials(),
    other = credentials();
  for (const u of [owner, other]) await registerVerified(server, u);
  const cookie = await loginCookie(server, owner);
  const change = (username, password = owner.password) =>
    request(server, "change-identity", {
      cookie,
      body: { username, password },
    });
  for (const name of ["admin", "editor", "hello\u200b", "\tname"])
    assert.equal((await change(name)).status, 400);
  assert.equal((await change(other.username)).status, 409);
  const name = credentials().username;
  assert.equal((await change(name, "invalid")).status, 401);
  assert.equal((await change(name.toUpperCase())).status, 200);
  const otherCookie = await loginCookie(server, other);
  assert.equal(
    (await profileRequest(server, owner.username, { cookie: otherCookie }))
      .status,
    404,
  );
  const { id } = await database.db.user.findUniqueOrThrow({
    where: { username: name },
  });
  await database.db.userSettings.update({
    where: { userId: id },
    data: { profileVisibility: "PUBLIC" },
  });
  assert.equal(
    (await profileRequest(server, owner.username, { cookie: otherCookie })).data
      .username,
    name,
  );
  const history = (await profileRequest(server, "me/export", { cookie })).data
    .usernames;
  assert.deepEqual(
    history.map((x) => x.name),
    [owner.username, name],
  );
  assert.equal(
    (
      await request(server, "register", {
        body: { ...credentials(), username: owner.username },
      })
    ).status,
    202,
  );
  assert.equal(
    (
      await request(server, "login", {
        body: { identity: owner.username, password: owner.password },
      })
    ).status,
    401,
  );
  renameFixture(owner.username,name);
  await loginCookie(server, { ...owner, username: name });
  const race = credentials().username;
  const attempts = await Promise.all([
    change(race),
    request(server, "change-identity", {
      cookie: otherCookie,
      body: { username: race, password: other.password },
    }),
  ]);
  assert.deepEqual(attempts.map((x) => x.status).sort(), [200, 409]);
});

test("email change verifies the new mailbox, rotates links and revokes sessions", async (t) => {
  const { server, database } = await authEnvironment(t);
  const user = credentials(),
    other = credentials();
  for (const u of [user, other]) await registerVerified(server, u);
  const cookie = await loginCookie(server, user);
  const email = credentials().email;
  const change = (body) =>
    request(server, "change-identity", {
      cookie,
      body: { password: user.password, ...body },
    });
  const confirm = (token) =>
    request(server, "confirm-email-change", { body: { token } });
  assert.equal((await change({ email: "invalid" })).status, 400);
  assert.equal((await change({ email, password: "wrong" })).status, 401);
  assert.equal((await change({ email: other.email })).status, 409);
  assert.equal((await change({ email })).status, 200);
  const rivalCookie = await loginCookie(server, other);
  assert.equal(
    (
      await request(server, "change-identity", {
        cookie: rivalCookie,
        body: { password: other.password, email },
      })
    ).status,
    409,
  );
  const initial = await mailLink(email, "/verify-email");
  assert.equal((await change({ resend: true })).status, 200);
  const resent = await mailLink(email, "/verify-email", initial);
  assert.equal((await confirm(linkToken(initial))).status, 400);
  assert.equal((await change({ resend: false })).status, 200);
  assert.equal((await confirm(linkToken(resent))).status, 400);
  assert.equal((await change({ email })).status, 200);
  const expired = await mailLink(email, "/verify-email", initial, resent);
  await database.db.pendingEmailChange.update({
    where: { email },
    data: { expiresAt: new Date(0) },
  });
  assert.equal((await confirm(linkToken(expired))).status, 400);
  assert.equal((await change({ email })).status, 200);
  const final = await mailLink(
    email,
    "/verify-email",
    initial,
    resent,
    expired,
  );
  assert.equal(
    (await profileRequest(server, "me", { cookie })).data.email,
    user.email,
  );
  await request(server, "forgot-password", { body: { email: user.email } });
  const reset = linkToken(await mailLink(user.email, "/reset-password"));
  const result = await Promise.all([
    confirm(linkToken(final)),
    confirm(linkToken(final)),
  ]);
  assert.deepEqual(result.map((x) => x.status).sort(), [200, 400]);
  assert.equal((await request(server, "me", { cookie })).status, 401);
  assert.equal(
    (
      await request(server, "reset-password", {
        body: {
          token: reset,
          password: user.password,
          confirmPassword: user.password,
        },
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request(server, "login", {
        body: { identity: email, password: user.password },
      })
    ).status,
    200,
  );
  for (const [to, subject] of [
    [user.email, "Änderung deiner E-Mail-Adresse angefordert"],
    [user.email, "Konto-E-Mail-Adresse geändert"],
    [email, "Konto-E-Mail-Adresse geändert"],
  ]) {
    await until(async () => {
      const r = await fetch(
        "http://127.0.0.1:18025/api/v1/search?query=" +
          encodeURIComponent("to:" + to),
      );
      const { messages } = await r.json();
      return messages.some((x) => x.Subject.endsWith(subject));
    }, 8000);
  }
});

test("privileged changes require enrolled session; factor survives confirmed email change", async (t) => {
  const { server, database } = await authEnvironment(t);
  const user = credentials();
  await registerVerified(server, user);
  await database.db.user.update({
    where: { username: user.username },
    data: { role: "ADMIN" },
  });
  const cookie = await loginCookie(server, user);
  const email = credentials().email;
  const change = (c) =>
    request(server, "change-identity", {
      cookie: c,
      body: { email, password: user.password },
    });
  await database.db.authenticationSession.updateMany({data:{factorVerifiedAt:new Date(Date.now()-9*3600000)}});
  assert.equal((await change(cookie)).status, 403);
  const verified = await request(server,"factor",{cookie,body:{action:"verify",code:takeCode(user.username)}});
  assert.equal(verified.status,201);
  const remove = (c) =>
    profileRequest(server, "me/delete-account", {
      cookie: c,
      method: "POST",
      body: { password: user.password, confirmation: "KONTO LÖSCHEN" },
    });
  assert.equal((await remove(verified.cookie)).status, 403);
  assert.equal((await change(verified.cookie)).status, 200);
  const token = linkToken(await mailLink(email, "/verify-email"));
  assert.equal(
    (await request(server, "confirm-email-change", { body: { token } })).status,
    200,
  );
  assert.equal(await database.db.secondFactor.count(), 1);
  assert.equal(
    (await request(server, "me", { cookie: verified.cookie })).status,
    401,
  );
});

test("account deletion removes pending changes, factor and all name links", async (t) => {
  const { server, database } = await authEnvironment(t);
  const user = credentials();
  await registerVerified(server, user);
  const { id } = await database.db.user.update({
    where: { username: user.username },
    data: { role: "EDITOR" },
  });
  const cookie = await loginCookie(server, user);
  const remove = (c) =>
    profileRequest(server, "me/delete-account", {
      cookie: c,
      method: "POST",
      body: { password: user.password, confirmation: "KONTO LÖSCHEN" },
    });
  await database.db.authenticationSession.updateMany({data:{factorVerifiedAt:new Date(Date.now()-9*3600000)}});
  assert.equal((await remove(cookie)).status, 403);
  const verified = await request(server,"factor",{cookie,body:{action:"verify",code:takeCode(user.username)}});
  assert.equal(verified.status,201);
  for (const fields of [
    { username: credentials().username },
    { email: credentials().email },
  ]) {
    assert.equal(
      (
        await request(server, "change-identity", {
          cookie: verified.cookie,
          body: { ...fields, password: user.password },
        })
      ).status,
      200,
    );
  }
  assert.equal((await remove(verified.cookie)).status, 200);
  for (const table of [
    "secondFactor",
    "pendingEmailChange",
    "authenticationSession",
    "authenticationToken",
    "usernameClaim",
  ])
    assert.equal(await database.db[table].count({ where: { userId: id } }), 0);
  assert.equal(
    await database.db.usernameClaim.count({
      where: { name: null, userId: null },
    }),
    2,
  );
  assert.equal(
    (
      await request(server, "register", {
        body: { ...credentials(), username: user.username },
      })
    ).status,
    202,
  );
  assert.equal(await database.db.user.count({where:{username:user.username}}),0);
});

test("competing mail reservations, account suspension and rate limiting", async (t) => {
  const { server, database } = await authEnvironment(t);
  const users = [credentials(), credentials()];
  const cookies = [];
  for (const user of users) {
    await registerVerified(server, user);
    cookies.push(await loginCookie(server, user));
  }
  const email = credentials().email;
  const requestChange = (i, body) =>
    request(server, "change-identity", {
      cookie: cookies[i],
      body: { password: users[i].password, ...body },
    });
  const attempts = await Promise.all([
    requestChange(0, { email }),
    requestChange(1, { email }),
  ]);
  assert.deepEqual(attempts.map((x) => x.status).sort(), [200, 409]);
  const winner = attempts.findIndex((x) => x.status === 200);
  const token = linkToken(await mailLink(email, "/verify-email"));
  await database.db.user.update({
    where: { username: users[winner].username },
    data: { status: "SUSPENDED" },
  });
  assert.equal(
    (await request(server, "confirm-email-change", { body: { token } })).status,
    401,
  );
  const loser = 1 - winner;
  for (let i = 0; i < 7; i++)
    assert.equal(
      (await requestChange(loser, { email, password: "wrong" })).status,
      401,
    );
  assert.equal(
    (await requestChange(loser, { email, password: "wrong" })).status,
    429,
  );
});
