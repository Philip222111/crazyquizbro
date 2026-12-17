import {loginWithFactor} from "./factor-fixture.mjs";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import {
  AUTH_SOCKET_NAMESPACE,
  REALTIME_PATH,
} from "../packages/shared/dist/index.js";
import {
  authEnvironment,
  credentials,
  linkToken,
  mailLink,
  mailCode,
  registerVerified,
  request,
} from "./auth-fixture.mjs";
import { io, ORIGIN, proxy, until } from "./realtime-fixture.mjs";

test(
  "registration, mail verification, account status, distributed HTTP and socket sessions, reset and change",
  { timeout: 80000 },
  async (t) => {
    const { database, server, node, redis } = await authEnvironment(t);
    const b = await node();
    const user = credentials();
    user.password = user.confirmPassword = randomBytes(6).toString("base64url");
    assert.equal(user.password.length, 8);
    const signIn = (
      server,
      identity = user.email,
      password = user.password,
      remember = false,
      cookie,
    ) =>
      loginWithFactor(server, {
        cookie,
        body: { identity, password, remember },
      });
    const call = (route, body) => request(server, route, { body });
    assert.equal((await request(server, "me")).status, 401);
    assert.equal(
      (await request(server, "register", { body: user, csrf: false })).status,
      403,
    );
    assert.equal(
      (
        await request(server, "register", {
          body: user,
          origin: "http://other.test",
        })
      ).status,
      403,
    );
    for (const bad of [
      { username: "SUPPORT" },
      { email: "invalid" },
      { password: "1234567", confirmPassword: "1234567" },
      { role: "ADMIN" },
      { confirmPassword: "different" },
    ])
      assert.equal((await call("register", { ...user, ...bad })).status, 400);

    const concurrent = await Promise.all([
      call("register", user),
      request(b, "register", {
        body: {
          ...user,
          username: user.username.toUpperCase(),
          email: user.email.toUpperCase(),
        },
      }),
    ]);
    assert.deepEqual(
      concurrent.map((result) => result.status).sort(),
      [202, 202],
    );
    assert.equal(
      (await call("register", { ...user, username: credentials().username }))
        .status,
      202,
    );
    const saved = await database.db.user.findUniqueOrThrow({
      where: { username: user.username },
      include: { profile: true, settings: true },
    });
    assert.equal(saved.status, "PENDING_VERIFICATION");
    assert.equal(saved.role, "PLAYER");
    assert.match(saved.passwordHash, /^\$argon2id\$/);
    assert.ok(saved.profile && saved.settings);
    assert.equal((await signIn(server)).data.step, "email");
    assert.equal(
      (await signIn(server, user.email, "unknown")).code,
      "INVALID_CREDENTIALS",
    );
    assert.equal(
      (await signIn(b, credentials().email, "unknown")).code,
      "INVALID_CREDENTIALS",
    );
    const first = await mailCode(user.email);
    const verify = (code) => call("verify-email", { email: user.email, code });
    const renew = async () => {
      await database.db.authenticationToken.updateMany({
        where: { userId: saved.id },
        data: { sentAt: new Date(0) },
      });
      assert.equal(
        (await call("resend-verification", { email: user.email })).status,
        202,
      );
    };
    await renew();
    const second = await mailCode(user.email, first);
    assert.equal((await verify(first)).status, 400);
    await database.db.authenticationToken.updateMany({
      where: { userId: saved.id },
      data: { expiresAt: new Date(0) },
    });
    assert.equal((await verify(second)).status, 400);
    await renew();
    const verified = await mailCode(user.email, first, second);
    assert.equal((await verify(verified)).status, 200);
    assert.equal((await verify(verified)).status, 400);
    const normal = await signIn(server);
    const remembered = await signIn(
      b,
      user.username.toUpperCase(),
      user.password,
      true,
    );
    assert.equal(normal.status, 200);
    assert.equal(remembered.status, 200);
    assert.match(normal.headers.get("set-cookie"), /HttpOnly; SameSite=Lax/);
    assert.doesNotMatch(normal.headers.getSetCookie()[0], /Max-Age/);
    assert.match(remembered.headers.get("set-cookie"), /Max-Age=2592000/);
    assert.equal(
      normal.headers.get("access-control-allow-credentials"),
      "true",
    );
    assert.deepEqual(Object.keys(normal.data).sort(), [
      "displayName",
      "id",
      "role",
      "username",
    ]);
    assert.equal(
      (await request(b, "me", { cookie: normal.cookie })).data.username,
      user.username,
    );
    const sessions = await request(server, "sessions", {
      cookie: normal.cookie,
    });
    assert.equal(sessions.data.length, 2);
    assert.equal(sessions.data.filter((row) => row.current).length, 1);
    const other = credentials();
    await registerVerified(b, other);
    const foreign = await signIn(b, other.email, other.password);
    const currentId = sessions.data.find((row) => row.current).id;
    // A tab still shows the other account after a browser-wide login change.
    const staleTab = {
      cookie: normal.cookie,
      expectedAccount: foreign.data.id,
    };
    for (const [route, options] of [
      ["sessions", {}],
      ["sessions/" + currentId, { method: "DELETE" }],
      ["logout-others", { body: {} }],
      ["logout-all", { body: {} }],
      ["logout", { body: {} }],
      ["change-password", { body: {} }],
    ]) {
      const result = await request(b, route, { ...staleTab, ...options });
      assert.equal(result.status, 409, route);
      assert.equal(result.code, "PROFILE_CHANGED");
      assert.equal(result.data, undefined);
      assert.equal(result.headers.has("set-cookie"), false);
    }
    const unchanged = await request(server, "sessions", {
      cookie: normal.cookie,
      expectedAccount: normal.data.id,
    });
    assert.equal(unchanged.data.length, 2);
    assert.ok(
      unchanged.data.some((row) => row.id === currentId && row.current),
    );
    const latencies = [];
    for (let i = 0; i < 12; i++) {
      const start = performance.now();
      assert.equal(
        (await request(i % 2 ? server : b, "me", { cookie: normal.cookie }))
          .status,
        200,
      );
      latencies.push(performance.now() - start);
    }
    latencies.sort((a, b) => a - b);
    t.diagnostic(
      `Session lookup on two local instances, 12 sequential requests: median ${latencies[6].toFixed(1)} ms, max ${latencies.at(-1).toFixed(1)} ms`,
    );
    assert.equal(
      (
        await request(b, "sessions/" + currentId, {
          method: "DELETE",
          cookie: foreign.cookie,
        })
      ).status,
      404,
    );
    const rotating = await signIn(
      b,
      user.username,
      user.password,
      false,
      normal.cookie,
    );
    assert.notEqual(rotating.cookie, normal.cookie);
    assert.equal(
      (await request(server, "me", { cookie: normal.cookie })).status,
      401,
    );

    const socket = io(b.base + AUTH_SOCKET_NAMESPACE, {
      path: REALTIME_PATH,
      transports: ["websocket"],
      autoConnect: false,
      reconnection: false,
      auth: { userId: "client-claimed-id" },
      extraHeaders: { Origin: ORIGIN, Cookie: rotating.cookie },
    });
    t.after(() => socket.disconnect());
    const connected = once(socket, "connect");
    socket.connect();
    await connected;
    assert.deepEqual(await socket.timeout(2500).emitWithAck("session:check"), {
      userId: saved.id,
    });
    assert.equal(
      (
        await request(server, "logout-others", {
          body: {},
          cookie: rotating.cookie,
        })
      ).status,
      200,
    );
    assert.equal(
      (await request(b, "me", { cookie: remembered.cookie })).status,
      401,
    );

    const unknown = await call("forgot-password", {
      email: credentials().email,
    });
    const known = await call("forgot-password", { email: user.email });
    assert.deepEqual(unknown.data, known.data);
    const resetToken = linkToken(await mailLink(user.email, "/reset-password"));
    const newPassword = credentials().password;
    const reset = {
      token: resetToken,
      password: newPassword,
      confirmPassword: newPassword,
    };
    const disconnected = once(socket, "disconnect");
    const attempts = await Promise.all([
      call("reset-password", reset),
      request(b, "reset-password", { body: reset }),
    ]);
    assert.deepEqual(
      attempts.map((result) => result.status).sort(),
      [200, 400],
    );
    await disconnected;
    assert.equal(
      (await request(server, "me", { cookie: rotating.cookie })).status,
      401,
    );
    assert.equal((await signIn(b, user.username)).status, 401);
    const active = await signIn(server, user.username, newPassword);
    assert.equal(active.status, 200);
    const changed = credentials().password;
    assert.equal(
      (
        await request(b, "change-password", {
          cookie: active.cookie,
          body: {
            currentPassword: newPassword,
            password: changed,
            confirmPassword: changed,
          },
        })
      ).status,
      200,
    );
    assert.equal(
      (await request(b, "me", { cookie: active.cookie })).status,
      401,
    );
    const last = await signIn(server, user.username, changed);
    assert.equal(last.status, 200);
    await database.db.authenticationSession.updateMany({
      where: { userId: saved.id },
      data: { lastSeenAt: new Date(0) },
    });
    assert.equal((await request(b, "me", { cookie: last.cookie })).status, 401);
    await database.db.user.update({
      where: { id: saved.id },
      data: { status: "SUSPENDED" },
    });
    assert.equal((await signIn(b, user.email, changed)).status, 401);
    const logs = server.output() + b.output();
    assert.ok(
      [user.password, verified, resetToken, saved.passwordHash].every(
        (secret) => !logs.includes(secret),
      ),
      "security logs exclude credentials and token material",
    );

    const address = credentials().email;
    for (let i = 0; i < 9; i++)
      assert.equal(
        (await signIn(i % 2 ? server : b, address, "wrong")).status,
        401,
      );
    const limited = await signIn(b, address, "wrong");
    assert.equal(limited.status, 429);
    const retryAfter = Number(limited.headers.get("retry-after"));
    assert.ok(retryAfter >= 1 && retryAfter <= 900);

    const downstream = new URL(redis);
    const relay = await proxy(t, Number(downstream.port));
    downstream.port = String(relay.port);
    const throughRelay = await node({}, downstream.toString());
    relay.pause();
    await until(
      async () =>
        (await signIn(throughRelay, "redis-down", "wrong")).status === 503,
    );
    relay.resume();
    await until(
      async () =>
        (await signIn(throughRelay, "redis-down", "wrong")).status === 401,
    );
    assert.equal(
      (
        await request(server, "logout-all", {
          cookie: foreign.cookie,
          body: {},
        })
      ).status,
      200,
    );
    assert.equal(
      (await request(b, "me", { cookie: foreign.cookie })).status,
      401,
    );
  },
);

test("server role guard uses only the resolved server principal", async () => {
  const require = createRequire(
    new URL("../apps/server/package.json", import.meta.url),
  );
  const { Reflector } = require("@nestjs/core");
  const { AuthGuard, RoleGuard, Roles } =
    await import("../apps/server/dist/auth/auth.guard.js");
  class AdminAccess {}
  Roles("ADMIN", "MODERATOR")(AdminAccess);
  const request = { headers: {}, body: { role: "ADMIN" } };
  const host = {
    getHandler: () => function handler() {},
    getClass: () => AdminAccess,
    switchToHttp: () => ({ getRequest: () => request }),
  };
  const roles = new RoleGuard(new Reflector());
  const security = { cookie: () => randomBytes(32).toString("base64url") };
  assert.throws(
    () => roles.canActivate(host),
    (error) => error.getStatus() === 401,
  );
  for (const role of ["PLAYER", "MODERATOR", "ADMIN"]) {
    const auth = new AuthGuard(
      {
        identify: async () => ({
          user: { role },
          verifiedRole: role,
          sessionId: "test-session",
        }),
      },
      security,
      new Reflector(),
    );
    assert.equal(await auth.canActivate(host), true);
    if (role === "PLAYER")
      assert.throws(
        () => roles.canActivate(host),
        (error) => error.getStatus() === 403,
      );
    else assert.equal(roles.canActivate(host), true);
  }
});

test("production cookie policy uses host prefix and rejects malformed or ambiguous secrets", async () => {
  const { AuthSecurity, newSecret } =
    await import("../apps/server/dist/auth/security.js");
  const security = new AuthSecurity({ environment: "production" }, {}, {}, {});
  const secret = newSecret();
  let options;
  security.setCookie(
    {
      cookie(name, value, settings) {
        assert.equal(name, "__Host-mindclash");
        assert.ok(value === secret);
        options = settings;
      },
    },
    secret,
    true,
  );
  assert.deepEqual(options, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 2592000000,
  });
  assert.ok(security.cookie("__Host-mindclash=" + secret) === secret);
  assert.equal(security.cookie("__Host-mindclash=invalid"), undefined);
  assert.equal(
    security.cookie(
      "__Host-mindclash=" + secret + "; __Host-mindclash=" + secret,
    ),
    undefined,
  );
});

test("Unavailable SMTP prevents registration before writing player or token data", async (t) => {
  const { database, server, node } = await authEnvironment(t, undefined, {
    AUTH_SMTP_URL: "",
  });
  const bad = await node({ AUTH_SMTP_URL: "smtp://127.0.0.1:1" });
  for (const api of [server, bad]) {
    assert.deepEqual((await request(api, "mail-status")).data, {
      available: false,
    });
    const rejected = await request(api, "register", { body: credentials() });
    assert.equal(rejected.status, 503);
    assert.equal(rejected.code, "SERVICE_UNAVAILABLE");
  }
  assert.equal(await database.db.user.count(), 0);
  assert.equal(await database.db.authenticationToken.count(), 0);
  const connected = await node();
  assert.deepEqual((await request(connected, "mail-status")).data, {
    available: true,
  });
});
