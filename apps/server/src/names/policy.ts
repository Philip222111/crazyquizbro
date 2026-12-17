import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { ApiException } from "../common/errors.js";
import { builtins, compileRules, type NameRule } from "./filter.js";

export type Field = "USERNAME" | "DISPLAY" | "BOTH";
export type Tx = Prisma.TransactionClient;

function setting(key: string, fallback: number, max: number) {
  const value = Number(process.env[key] ?? fallback);
  if (!Number.isInteger(value) || value < 1 || value > max)
    throw new Error("Invalid " + key);
  return value;
}
export const reviewAt = setting("NAME_REVIEW_THRESHOLD", 3, 1000);
export const priorityAt = setting("NAME_PRIORITY_THRESHOLD", 5, 1000);
export const windowDays = setting("NAME_WINDOW_DAYS", 7, 365);
export const retentionDays = setting("NAME_RETENTION_DAYS", 90, 3650);
if (reviewAt > priorityAt || windowDays > retentionDays)
  throw new Error("Invalid name moderation thresholds");

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const key = ({ kind, term }: NameRule) => kind + ":" + term;
const defaults = new Map(builtins.map((r) => [key(r), r]));
const baseHash = hash("v1" + JSON.stringify(builtins));
type Policy = {
  hash: string;
  rules: NameRule[];
  check: ReturnType<typeof compileRules>;
};
let cached: Policy | undefined;

// Only private DB overrides are read. Cache the expensive compiled matcher by content,
// so workers never need broadcasts, a TTL or shared memory for invalidation.
export async function policy(tx: Tx): Promise<Policy> {
  const changes = await tx.nameRuleOverride.findMany({
    orderBy: [{ kind: "asc" }, { term: "asc" }],
  });
  const id = hash(baseHash + JSON.stringify(changes));
  if (cached?.hash === id) return cached;
  const merged = new Map(defaults);
  for (const change of changes) {
    const rule = { kind: change.kind as NameRule["kind"], term: change.term };
    if (change.enabled) merged.set(key(rule), rule);
    else merged.delete(key(rule));
  }
  const rules = Array.from(merged.values());
  cached = { hash: id, rules, check: compileRules(rules) };
  return cached;
}

export function inspectNames(
  rules: Policy,
  user: {
    username: string;
    profile: { displayName: string } | null;
    role: string;
  },
  deep = true,
) {
  const team = user.role === "ADMIN" || user.role === "MODERATOR";
  const login = rules.check(user.username, team, deep);
  const display = user.profile
    ? rules.check(user.profile.displayName, team, deep)
    : login;
  const result =
    login.verdict === "deny" || display.verdict === "allow" ? login : display;
  const field: Field =
    login.verdict === display.verdict
      ? "BOTH"
      : login === result
        ? "USERNAME"
        : "DISPLAY";
  return { verdict: result.verdict, field, rule: result.rule };
}

export async function validateNames(
  tx: Tx,
  username: string,
  displayName: string,
  role: string,
) {
  const rules = await policy(tx);
  const outcome = inspectNames(
    rules,
    { username, profile: { displayName }, role },
    false,
  );
  if (outcome.verdict === "deny") throw new ApiException("NAME_FORBIDDEN", 400);
  return outcome;
}

export async function setRule(tx: Tx, rule: NameRule, enabled: boolean) {
  const original = defaults.get(key(rule));
  if (Boolean(original) === enabled) {
    await tx.nameRuleOverride.deleteMany({ where: rule });
  } else {
    if ((await tx.nameRuleOverride.count()) >= 2000)
      throw new ApiException("CONFLICT", 409);
    await tx.nameRuleOverride.upsert({
      where: { kind_term: rule },
      create: { ...rule, enabled },
      update: { enabled },
    });
  }
}
