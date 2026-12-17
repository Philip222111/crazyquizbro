import type { Locale } from "@mindclash/shared";
import {
  QUIZSHOW_PATH,
  showFrameSchema,
  showDirectorySchema,
  showRoomSchema,
  type ShowAction,
} from "@mindclash/shared/quizshow";
import { api, ApiClientError, object } from "../api-client";
import { apiOrigin } from "../config";

function data<T>(parse: (input: unknown) => T) {
  return (value: unknown) => {
    const envelope = object(value);
    if (envelope.success !== true) throw new ApiClientError("invalid");
    return parse(envelope.data);
  };
}
export const parseShowFrame = (id: string) => (input: unknown) => {
  const frame = showFrameSchema.parse(input);
  if (frame.id !== id.toLowerCase()) throw new ApiClientError("invalid");
  return frame;
};
const access = (account: string, signal: AbortSignal) => ({
  authenticated: true,
  expectedAccount: account,
  signal,
  retry: false,
});
const room = (id: string) => `${QUIZSHOW_PATH}/${id}`;
export const showApi = {
  list: (account: string, signal: AbortSignal) =>
    api.get(
      QUIZSHOW_PATH + "/rooms",
      data(showDirectorySchema.parse),
      access(account, signal),
    ),
  create: (
    account: string,
    requestId: string,
    signal: AbortSignal,
    language?: Locale,
    isPublic = false,
  ) =>
    api.post(
      QUIZSHOW_PATH + "/rooms",
      { requestId, language, ...(isPublic ? { public: true } : {}) },
      data(showRoomSchema.parse),
      access(account, signal),
    ),
  join: (
    account: string,
    target: { code: string } | { id: string },
    signal: AbortSignal,
  ) =>
    api.post(
      QUIZSHOW_PATH + "/join",
      target,
      data(showRoomSchema.parse),
      access(account, signal),
    ),
  read: (account: string, id: string, signal: AbortSignal) =>
    api.get(room(id), data(parseShowFrame(id)), access(account, signal)),
  change: (
    account: string,
    id: string,
    action: ShowAction,
    signal: AbortSignal,
  ) =>
    api.post(
      room(id),
      { action },
      data(parseShowFrame(id)),
      access(account, signal),
    ),
  events: (id: string) =>
    new EventSource(apiOrigin + room(id) + "/live", { withCredentials: true }),
};
