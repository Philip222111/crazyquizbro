import { api, ApiClientError, object } from "../api-client";

const base = "/api/v1/admin/names";
const statuses = ["OPEN", "REJECTED", "RENAMED", "STALE", "UNDONE"] as const;
const decisions = ["AUTO", "MODERATOR", "SELF", "UNDO"] as const;
export const kinds = [
  "PART",
  "EXACT",
  "COMBINATION",
  "CONTEXT",
  "RESERVED",
  "ALLOW",
] as const;
export type NameRule = { kind: (typeof kinds)[number]; term: string };
export type CaseAction = "confirm" | "reject" | "undo";
export type Change =
  { action: CaseAction; item: NameCase } | { rule: NameRule; enabled: boolean };

function valid(condition: unknown): asserts condition {
  if (!condition) throw new ApiClientError("invalid");
}
function string(value: unknown) {
  valid(typeof value === "string");
  return value;
}
function number(value: unknown) {
  valid(typeof value === "number" && Number.isSafeInteger(value) && value >= 0);
  return value;
}
function option<T extends string | number>(
  value: unknown,
  options: readonly T[],
) {
  const found = options.find((key) => key === value);
  valid(found !== undefined);
  return found;
}
function data(value: unknown) {
  const result = object(value);
  valid(result.success === true);
  return object(result.data);
}
function entries(value: unknown) {
  valid(Array.isArray(value));
  return value.map(object);
}
function decodeCases(value: unknown) {
  const result = data(value);
  return {
    total: number(result.total),
    items: entries(result.items).map((row) => ({
      id: string(row.id),
      targetId: string(row.targetId),
      username: string(row.username),
      displayName: string(row.displayName),
      status: option(row.status, statuses),
      priority: option(row.priority, [0, 1, 2] as const),
      reportCount: number(row.reportCount),
      createdAt: string(row.createdAt),
      updatedAt: string(row.updatedAt),
      version: number(row.version),
      rule: string(row.rule),
      canUndo: row.canUndo === true,
    })),
  };
}
export type NameCase = ReturnType<typeof decodeCases>["items"][number];

function decodeHistory(value: unknown) {
  return entries(data(value).items).map((row) => ({
    id: string(row.id),
    oldUsername: string(row.oldUsername),
    newUsername: string(row.newUsername),
    oldDisplayName: string(row.oldDisplayName),
    newDisplayName: string(row.newDisplayName),
    reason: string(row.reason),
    rule: string(row.rule),
    kind: option(row.kind, decisions),
    moderatorId: row.moderatorId == null ? null : string(row.moderatorId),
    createdAt: string(row.createdAt),
  }));
}
function decodeRules(value: unknown): NameRule[] {
  return entries(data(value).items).map((row) => ({
    kind: option(row.kind, kinds),
    term: string(row.term),
  }));
}
function options(expectedAccount: string, signal?: AbortSignal) {
  return { authenticated: true, expectedAccount, signal };
}

export const namesApi = {
  cases: (owner: string, closed: boolean, page: number, signal: AbortSignal) =>
    api.get(
      base + "/cases?page=" + page + "&closed=" + closed,
      decodeCases,
      options(owner, signal),
    ),
  history: (owner: string, id: string, signal: AbortSignal) =>
    api.get(
      base + "/history/" + encodeURIComponent(id),
      decodeHistory,
      options(owner, signal),
    ),
  rules: (owner: string, signal: AbortSignal) =>
    api.get(base + "/rules", decodeRules, options(owner, signal)),
  change(owner: string, change: Change, reason: string, field?: string) {
    const rule = "rule" in change;
    return api.post(
      base + (rule ? "/rules" : "/cases/" + encodeURIComponent(change.item.id)),
      rule
        ? { ...change.rule, enabled: change.enabled, reason }
        : {
            action: change.action,
            updatedAt: change.item.updatedAt,
            reason,
            field,
          },
      (value) => valid(data(value).changed === true),
      options(owner),
    );
  },
};
