import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { request } from "./auth-fixture.mjs";
import { ORIGIN } from "./realtime-fixture.mjs";
const { TOTP } = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
)("otpauth");
export const token = (secret, offset = 0) =>
  new TOTP({ secret }).generate({ timestamp: Date.now() + offset * 30000 });
export async function enroll(server, user, cookie, origin = ORIGIN) {
  const post = (body) => request(server, "factor", { cookie, origin, body });
  const setup = await post({ action: "setup", password: user.password });
  assert.equal(setup.status, 201);
  const result = await post({
    action: "confirm",
    code: token(setup.data.secret, -1),
  });
  assert.equal(result.status, 201);
  return { cookie: result.cookie, recoveryCodes: result.data.recoveryCodes };
}
