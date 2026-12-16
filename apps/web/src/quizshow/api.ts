import type { Locale } from "@mindclash/shared";
import {
  QUIZSHOW_PATH,
  type PublicShow,
  type ShowAction,
  type ShowFrame,
} from "@mindclash/shared/quizshow";
import { api, object } from "../api-client";
import { apiOrigin } from "../config";

const data = <T>(value: unknown) => object(value).data as T;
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
      data<{ resume: string | null; rooms: PublicShow[] }>,
      access(account, signal),
    ),
  create: (account: string, requestId: string, signal: AbortSignal, language?: Locale, isPublic = false) =>
    api.post(
      QUIZSHOW_PATH + "/rooms",
      { requestId, language, ...(isPublic ? { public: true } : {}) },
      data<{ roomId: string }>,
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
      data<{ roomId: string }>,
      access(account, signal),
    ),
  read: (account: string, id: string, signal: AbortSignal) =>
    api.get(room(id), data<ShowFrame>, access(account, signal)),
  change: (
    account: string,
    id: string,
    action: ShowAction,
    signal: AbortSignal,
  ) => api.post(room(id), { action }, data<ShowFrame>, access(account, signal)),
  events: (id: string) =>
    new EventSource(apiOrigin + room(id) + "/live", { withCredentials: true }),
};
