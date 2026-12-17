import { normalizeUsername, usernamePattern } from "@mindclash/shared";
import { ApiException } from "../common/errors.js";
import { validateNames, type Tx } from "./policy.js";
import { reserveNeutral } from "./store.js";

export async function selectLogin(
  tx: Tx,
  raw: string,
  role: string,
  userId?: string,
) {
  const username = normalizeUsername(raw);
  const displayName = raw.trim();
  const result = await validateNames(tx, username, displayName, role);
  if (
    /[\p{Cc}\p{Cf}]/u.test(raw) ||
    !usernamePattern.test(username) ||
    displayName.length > 40
  )
    throw new ApiException("VALIDATION_FAILED", 400);
  if (!(await reserveNeutral(tx, username, userId)))
    throw new ApiException("USERNAME_TAKEN", 409);
  return { username, displayName, result };
}
