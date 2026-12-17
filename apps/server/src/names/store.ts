import { randomInt } from "node:crypto";
import type { NameCase, NameHistory } from "@prisma/client";
import { digest } from "../auth/security.js";
import { lockUser } from "../auth/sessions.js";
import { ApiException } from "../common/errors.js";
import { inspectNames, policy, type Field, type Tx } from "./policy.js";

export function conflict(): never {
  throw new ApiException("CONFLICT", 409);
}
export async function current(tx: Tx, id: string) {
  const user = await tx.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      nameVersion: true,
      nameChange: true,
      nameDismissed: true,
      role: true,
      status: true,
      guest: true,
      profile: { select: { displayName: true } },
    },
  });
  if (!user || user.guest || user.status === "ANONYMIZED")
    throw new ApiException("RESOURCE_NOT_FOUND", 404);
  return { ...user, displayName: user.profile?.displayName ?? user.username };
}
type User = Awaited<ReturnType<typeof current>>;
export function matches(user: User, row: NameCase) {
  return (
    user.id === row.targetId &&
    user.username === row.username &&
    user.displayName === row.displayName &&
    user.nameVersion === row.version
  );
}

export async function openCase(tx: Tx, u: User, rule: string) {
  const identity = { targetId: u.id, version: u.nameVersion };
  const row = await tx.nameCase.upsert({
    where: { targetId_version: identity },
    update: {},
    create: {
      ...identity,
      username: u.username,
      displayName: u.displayName,
      rule,
    },
  });
  if (!matches(u, row)) conflict();
  return row;
}
export async function queueReview(
  tx: Tx,
  id: string,
  result: { verdict: string; rule: string },
) {
  if (result.verdict === "review")
    await openCase(tx, await current(tx, id), result.rule);
}

// Serialize only competing candidates. The database also enforces unique permanent login claims.
export async function reserveNeutral(tx: Tx, raw: string, userId?: string) {
  const candidate = raw.normalize("NFKC").toLowerCase();
  if (!/^spieler\d+$/.test(candidate)) return true;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(81231,hashtext(${candidate}))`;
  const claim = await tx.usernameClaim.findUnique({
    where: { key: digest(candidate) },
  });
  if (claim && claim.userId !== userId) return false;
  const used = await tx.$queryRaw<
    { userId: string }[]
  >`SELECT "userId" FROM "PlayerProfile" WHERE lower(normalize("displayName", NFKC))=${candidate} LIMIT 2`;
  return !used.some((r) => r.userId !== userId);
}
export async function neutral(
  tx: Tx,
  draw = () => randomInt(100000, 1000000000),
) {
  const rules = await policy(tx);
  for (let i = 0; i < 24; i++) {
    const displayName = "Spieler" + draw();
    if (
      rules.check(displayName, false).verdict === "allow" &&
      (await reserveNeutral(tx, displayName))
    )
      return displayName;
  }
  throw new ApiException("SERVICE_UNAVAILABLE", 503);
}

type Change = Pick<
  NameHistory,
  "newUsername" | "newDisplayName" | "kind" | "rule" | "reason" | "moderatorId"
> & { credit: string | null; dismiss?: string };
// Callers hold the user row lock. Change history, visible name, seat snapshots,
// old-case invalidation and the free choice commit or roll back together.
export async function writeNames(tx: Tx, user: User, change: Change) {
  const { credit, dismiss, ...event } = change;
  const { newUsername: username, newDisplayName: displayName } = event;
  const targetId = user.id;
  const version = user.nameVersion;
  if (username === user.username && displayName === user.displayName) return;
  const updated = await tx.user.updateMany({
    where: { id: targetId, nameVersion: version, username: user.username },
    data: {
      username,
      nameVersion: { increment: 1 },
      nameChange: credit,
      nameDismissed: dismiss ?? null,
    },
  });
  if (!updated.count) conflict();
  if (displayName !== user.displayName) {
    await tx.playerProfile.upsert({
      where: { userId: targetId },
      create: { userId: targetId, displayName },
      update: { displayName },
    });
    await tx.$executeRaw`UPDATE "QuizshowRoom" r SET version=version+1 FROM "QuizshowSeat" s
     WHERE s."userId"=${targetId}::uuid AND r.id=s."roomId" AND r.phase IN ('LOBBY','QUESTION','REVEAL')`;
    await tx.quizshowSeat.updateMany({
      where: { userId: targetId },
      data: { name: displayName.slice(0, 32) },
    });
  }
  await tx.nameHistory.create({
    data: {
      ...event,
      targetId,
      version,
      oldCredit: user.nameChange,
      oldUsername: user.username,
      oldDisplayName: user.displayName,
    },
  });
  await tx.nameCase.updateMany({
    where: { targetId, version, status: "OPEN" },
    data: { status: "STALE" },
  });
}
export async function selfChange(
  tx: Tx,
  user: User,
  username: string,
  displayName: string,
) {
  const credit = user.nameChange;
  const changedLogin = username !== user.username;
  const changedDisplay = displayName !== user.displayName;
  if (!changedLogin && !changedDisplay) return;
  if (
    (changedLogin && !(await reserveNeutral(tx, username, user.id))) ||
    (changedDisplay && !(await reserveNeutral(tx, displayName, user.id)))
  )
    throw new ApiException("USERNAME_TAKEN", 409);
  const remaining =
    credit === "BOTH"
      ? changedLogin
        ? changedDisplay
          ? null
          : "DISPLAY"
        : "USERNAME"
      : (credit === "DISPLAY" && changedDisplay) ||
          (credit === "USERNAME" && changedLogin)
        ? null
        : credit;
  await writeNames(tx, user, {
    newUsername: username,
    newDisplayName: displayName,
    kind: "SELF",
    rule: "",
    reason: "PLAYER_CHOICE",
    moderatorId: null,
    credit: remaining,
  });
}

export async function rename(
  tx: Tx,
  user: User,
  row: NameCase,
  field: Field,
  rule: string,
  reason: string,
  moderatorId: string | null,
) {
  if (!matches(user, row) || row.status !== "OPEN") conflict();
  const name = await neutral(tx);
  if (user.username === user.displayName.normalize("NFKC").toLowerCase())
    field = "BOTH";
  await tx.nameCase.update({
    where: { id: row.id },
    data: { status: "RENAMED", rule },
  });
  await writeNames(tx, user, {
    newUsername: field === "DISPLAY" ? user.username : name.toLowerCase(),
    newDisplayName: field === "USERNAME" ? user.displayName : name,
    kind: moderatorId ? "MODERATOR" : "AUTO",
    moderatorId,
    rule,
    reason,
    credit: user.nameChange && user.nameChange !== field ? "BOTH" : field,
  });
  await tx.userSettings.updateMany({
    where: { userId: user.id },
    data: { revision: { increment: 1 } },
  });
}
export async function undo(
  tx: Tx,
  user: User,
  row: NameCase,
  moderatorId: string,
  reason: string,
) {
  if (row.status !== "RENAMED" || user.nameVersion !== row.version + 1)
    conflict();
  const prev = await tx.nameHistory.findUnique({
    where: { targetId_version: { targetId: user.id, version: row.version } },
  });
  if (
    !prev ||
    !["AUTO", "MODERATOR"].includes(prev.kind) ||
    prev.newUsername !== user.username ||
    prev.newDisplayName !== user.displayName ||
    prev.oldUsername !== row.username ||
    prev.oldDisplayName !== row.displayName
  )
    conflict();
  const rules = await policy(tx);
  // A reversal cannot give a player staff privileges.
  for (const name of [row.username, row.displayName]) {
    if (
      user.role !== "ADMIN" &&
      user.role !== "MODERATOR" &&
      rules.check(name, false).rule.startsWith("RESERVED:")
    )
      conflict();
  }
  if (!(await reserveNeutral(tx, row.displayName, user.id))) conflict();
  if (row.username !== user.username) {
    // claim_username recreates this claim within the same transaction. Neither other
    // owners' aliases nor anonymized claims may ever be released.
    const claim = await tx.usernameClaim.deleteMany({
      where: { key: digest(row.username), userId: user.id },
    });
    if (!claim.count) conflict();
  }
  await tx.nameCase.update({
    where: { id: row.id },
    data: { status: "UNDONE" },
  });
  await writeNames(tx, user, {
    newUsername: row.username,
    newDisplayName: row.displayName,
    credit: prev.oldCredit,
    kind: "UNDO",
    reason,
    rule: row.rule,
    moderatorId,
    dismiss: rules.hash,
  });
  await tx.userSettings.updateMany({
    where: { userId: user.id },
    data: { revision: { increment: 1 } },
  });
}

export async function checkExisting(
  tx: Tx,
  userId: string,
  expectedVersion: number,
  apply: boolean,
  policyHash: string,
): Promise<{ action: "RENAME" | "REVIEW" | "SKIP"; rule: string }> {
  const skip = { action: "SKIP" as const, rule: "" };
  if (apply) await lockUser(tx, userId);
  const exists = await tx.user.findFirst({
    where: {
      id: userId,
      nameVersion: expectedVersion,
      status: { not: "ANONYMIZED" },
      guest: false,
    },
    select: { id: true },
  });
  if (!exists) return skip;
  const user = await current(tx, userId);
  const rules = await policy(tx);
  if (rules.hash !== policyHash) conflict();
  if (user.nameDismissed === rules.hash || user.nameVersion !== expectedVersion)
    return skip;
  const result = inspectNames(rules, user);
  if (result.verdict === "allow") return skip;
  const previous = await tx.nameCase.findUnique({
    where: {
      targetId_version: { targetId: userId, version: user.nameVersion },
    },
  });
  if (
    previous &&
    (!matches(user, previous) ||
      (previous.status === "OPEN" && result.verdict === "review"))
  )
    return skip;
  if (apply) {
    let row = previous ?? (await openCase(tx, user, result.rule));
    if (row.status === "REJECTED")
      row = await tx.nameCase.update({
        where: { id: row.id },
        data: { status: "OPEN", rule: result.rule },
      });
    if (result.verdict === "deny")
      await rename(
        tx,
        user,
        row,
        result.field,
        result.rule,
        "POLICY_SCAN",
        null,
      );
  }
  return {
    action: result.verdict === "deny" ? "RENAME" : "REVIEW",
    rule: result.rule,
  };
}
