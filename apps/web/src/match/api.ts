import {
  ackResponseSchema,
  resultResponseSchema,
  snapshotSchema,
} from "@mindclash/shared/responses";
import { TRAINING_PATH } from "@mindclash/shared/training";
import {
  GAME_PATH,
  reportTicketSchema,
  type ReportReason,
  type GameAnswer,
} from "@mindclash/shared/game";
import type { ScoringStrategyId } from "@mindclash/shared/scoring";
import { api, ApiClientError, object } from "../api-client";

export type MatchCommand = "join" | "ready" | "start" | "cancel";
const payload = (value: unknown) => {
  const response = object(value);
  if (response.success !== true) throw new ApiClientError("invalid");
  return object(response.data);
};
const snapshot = (body: unknown) => snapshotSchema.parse(payload(body));
const ack = (body: unknown) => ackResponseSchema.parse(payload(body));
const path = (id: string) => GAME_PATH + "/" + encodeURIComponent(id);
const options = (account: string, signal: AbortSignal) => ({
  authenticated: true,
  expectedAccount: account,
  signal,
  retry: false,
});

export const matchApi = {
  snapshot: (account: string, id: string, signal: AbortSignal) =>
    api.get(path(id), snapshot, options(account, signal)),
  result: (account: string, id: string, signal: AbortSignal) =>
    api.get(
      path(id) + "/result",
      (value) => resultResponseSchema.parse(payload(value)),
      options(account, signal),
    ),
  practice: (
    account: string,
    id: string,
    topicId: string,
    requestId: string,
    signal: AbortSignal,
  ) =>
    api.post(
      TRAINING_PATH + "/matches/" + encodeURIComponent(id) + "/practice",
      { topicId, requestId },
      ack,
      options(account, signal),
    ),
  report: (
    account: string,
    id: string,
    number: number,
    reason: ReportReason,
    signal: AbortSignal,
  ) =>
    api.post(
      path(id) + "/question-reports",
      { number, reason },
      (value) => {
        const parsed = reportTicketSchema.safeParse(payload(value));
        if (!parsed.success) throw new ApiClientError("invalid");
        return parsed.data;
      },
      options(account, signal),
    ),
  command: (
    account: string,
    id: string,
    command: MatchCommand,
    requestId: string,
    signal: AbortSignal,
  ) =>
    api.post(
      path(id) + "/" + command,
      { requestId },
      ack,
      options(account, signal),
    ),
  answer: (
    account: string,
    id: string,
    round: string,
    input: GameAnswer,
    signal: AbortSignal,
  ) =>
    api.post(
      path(id) + "/rounds/" + encodeURIComponent(round) + "/answer",
      input,
      ack,
      options(account, signal),
    ),
  create: (
    account: string,
    config: { questionCount: number; scoringStrategy: ScoringStrategyId },
    requestId: string,
    signal: AbortSignal,
  ) =>
    api.post(GAME_PATH, { config, requestId }, ack, options(account, signal)),
};
export function errorLabel(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Der Match konnte nicht synchronisiert werden.";
}
export function uncertain(error: unknown) {
  return (
    !(error instanceof ApiClientError) ||
    error.kind !== "response" ||
    (error.status ?? 500) >= 500
  );
}
export function inaccessible(error: unknown) {
  return (
    error instanceof ApiClientError &&
    ([401, 403, 404].includes(error.status ?? 0) ||
      error.code === "PROFILE_CHANGED")
  );
}
