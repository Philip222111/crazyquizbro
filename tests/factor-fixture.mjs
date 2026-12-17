import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { request } from "./auth-fixture.mjs";

const { TOTP } = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
)("otpauth");
export const token = (secret, offset = 0) =>
  new TOTP({ secret }).generate({ timestamp: Date.now() + offset * 30000 });
export function enrolled(user, cookie) {
  const factor = factorFor(user.username);
  assert.ok(factor);
  return { cookie, recoveryCodes: [...factor.recoveryCodes] };
}

// Only test processes retain the codes returned by real enrolment. No server test switch.
const authenticators = new Map();
export function saveFactor(key, secret, recoveryCodes, step) {
  const factor = { secret, recoveryCodes: [...recoveryCodes], step };
  authenticators.set(key, factor);
  return factor;
}
export function takeCode(key) {
  const factor = authenticators.get(key);
  assert.ok(factor, "Expected an enrolled fixture account");
  const now = Math.floor(Date.now() / 30000);
  const step = Math.max(now, factor.step + 1);
  if (step > now + 1) return factor.recoveryCodes.pop();
  factor.step = step;
  return new TOTP({ secret: factor.secret }).generate({
    timestamp: step * 30000,
  });
}
export async function loginWithFactor(server, options) {
  const result = await request(server, "login", options);
  if (result.status !== 200 || result.data.step === "email") return result;
  const { challenge, secret, username } = result.data;
  const key = username;
  const offset = options.firstOffset ?? 0;
  const step = Math.floor(Date.now() / 30000) + offset;
  const code = secret
    ? new TOTP({ secret }).generate({ timestamp: step * 30000 })
    : takeCode(key);
  const completed = await request(server, "login/complete", {
    origin: options.origin,
    cookie: [result.cookie, options.cookie].filter(Boolean).join("; "),
    body: { challenge, code },
  });
  if (completed.status !== 200) return completed;
  if (secret) saveFactor(key, secret, completed.data.recoveryCodes, step);
  return { ...completed, data: completed.data.user };
}
export function factorFor(username) {
  return authenticators.get(username);
}
export function renameFixture(previous, next) {
  authenticators.set(next, authenticators.get(previous));
}
