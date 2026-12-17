import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { Secret, TOTP } from "otpauth";
import { ApiException } from "../common/errors.js";

export function factorKey() {
  const raw = process.env.AUTH_TOTP_KEY ?? "";
  const bytes = Buffer.from(raw, "base64");
  if (bytes.length !== 32 || bytes.toString("base64") !== raw)
    throw new ApiException("SERVICE_UNAVAILABLE", 503);
  return bytes;
}
export const newFactorSecret = () => new Secret({ size: 20 }).base32;
export function seal(value: string, owner: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", factorKey(), iv);
  cipher.setAAD(Buffer.from(owner));
  const body = Buffer.concat([cipher.update(value, "ascii"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}
export function open(value: string, owner: string) {
  const data = Buffer.from(value, "base64");
  const cipher = createDecipheriv(
    "aes-256-gcm",
    factorKey(),
    data.subarray(0, 12),
  );
  cipher.setAAD(Buffer.from(owner));
  cipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([
    cipher.update(data.subarray(28)),
    cipher.final(),
  ]).toString("ascii");
}
export function acceptedStep(
  secret: string,
  token: string,
  previous: bigint | null,
  now = Date.now(),
) {
  if (!/^\d{6}$/.test(token)) return null;
  const delta = new TOTP({
    secret,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
  }).validate({ token, timestamp: now, window: 1 });
  if (delta === null) return null;
  const step = BigInt(Math.floor(now / 30000) + delta);
  return previous === null || step > previous ? step : null;
}
