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
