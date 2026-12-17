import type { Locale } from "@mindclash/shared";
import {
  CORE_PATH,
  type DailyPuzzle,
  type DailyReveal,
  type ShopCommand,
  shopStateSchema,
  playFeaturesSchema,
  leaderboardSchema,
  seasonSchema,
  personalSeasonSchema,
  progressSummarySchema,
  type CoreLobby,
  type CorePlayer,
  type CoreProgress,
  type CoreSocial,
  type LobbyMode,
  type LobbyFriend,
  type LobbyKind,
  type OnlineGameConfig,
  invitationCountSchema,
  queueStateSchema,
} from "@mindclash/shared/game";
import { api, object } from "../api-client";

const data = <T>(value: unknown) => object(value).data as T;
const access = (expectedAccount?: string, signal?: AbortSignal) => ({
  authenticated: !!expectedAccount,
  expectedAccount,
  signal,
  retry: false,
});
export const coreApi = {
  daily: (signal: AbortSignal) =>
    api.get(CORE_PATH + "/daily", data<DailyPuzzle>, access(undefined, signal)),
  solve: (day: number, choice: number, signal: AbortSignal) =>
    api.post(
      CORE_PATH + "/daily",
      { day, choice },
      data<DailyReveal & { right: boolean }>,
      access(undefined, signal),
    ),
  shop: (id: string, signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/shop",
      (body) => shopStateSchema.parse(object(body).data),
      access(id, signal),
    ),
  purchase: (id: string, command: ShopCommand, signal: AbortSignal) =>
    api.post(
      CORE_PATH + "/shop",
      command,
      (body) => shopStateSchema.parse(object(body).data),
      access(id, signal),
    ),
  features: (signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/features",
      (body) => playFeaturesSchema.parse(object(body).data),
      access(undefined, signal),
    ),
  progress: (id: string, signal: AbortSignal) =>
    api.get(CORE_PATH + "/progress", data<CoreProgress>, access(id, signal)),
  summary: (id: string, signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/progress/summary",
      (value) => progressSummarySchema.parse(object(value).data),
      access(id, signal),
    ),
  season: (signal: AbortSignal, id?: string) =>
    api.get(
      CORE_PATH + (id ? "/leaderboard/season/me" : "/leaderboard/season"),
      (value) =>
        (id ? personalSeasonSchema : seasonSchema).parse(object(value).data),
      access(id, signal),
    ),
  leaderboard: (signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/leaderboard",
      (value) => leaderboardSchema.parse(object(value).data),
      access(undefined, signal),
    ),
  queue: (id: string, signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/queue",
      (body) => queueStateSchema.parse(object(body).data),
      access(id, signal),
    ),
  enqueue: (
    id: string,
    mode: OnlineGameConfig["mode"],
    capacity: number,
    signal: AbortSignal,
    language?: Locale,
  ) =>
    api.post(
      CORE_PATH + "/queue",
      { mode, capacity, language },
      (body) => queueStateSchema.parse(object(body).data),
      access(id, signal),
    ),
  cancel: (id: string, signal: AbortSignal) =>
    api.post(
      CORE_PATH + "/queue/cancel",
      {},
      (body) => queueStateSchema.parse(object(body).data),
      access(id, signal),
    ),
  createLobby: (
    id: string,
    capacity: number,
    requestId: string,
    signal: AbortSignal,
    mode: LobbyMode,
    language?: Locale,
    inviteUserId?: string,
  ) =>
    api.post(
      CORE_PATH + "/lobbies",
      { mode, capacity, requestId, language, inviteUserId },
      data<CoreLobby>,
      access(id, signal),
    ),
  lobby: (id: string, matchId: string, signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/lobbies/" + matchId,
      data<CoreLobby>,
      access(id, signal),
    ),
  join: (id: string, code: string, signal: AbortSignal) =>
    api.post(
      CORE_PATH + "/lobbies/join",
      { code },
      data<{ matchId: string }>,
      access(id, signal),
    ),
  lobbyFriends: (
    id: string,
    lobbyId: string,
    kind: LobbyKind,
    signal: AbortSignal,
  ) =>
    api.get(
      CORE_PATH + "/lobbies/" + lobbyId + "/friends?kind=" + kind,
      data<LobbyFriend[]>,
      access(id, signal),
    ),
  invite: (
    id: string,
    lobbyId: string,
    kind: LobbyKind,
    userId: string,
    signal: AbortSignal,
  ) =>
    api.post(
      CORE_PATH + "/lobbies/" + lobbyId + "/invite",
      { userId, kind },
      data<{ matchId: string } | { roomId: string }>,
      access(id, signal),
    ),
  accept: (id: string, matchId: string, signal: AbortSignal) =>
    api.post(
      CORE_PATH + "/lobbies/" + matchId + "/join",
      {},
      data<{ matchId: string }>,
      access(id, signal),
    ),
  rematch: (id: string, matchId: string, signal: AbortSignal) =>
    api.post(
      CORE_PATH + "/matches/" + matchId + "/rematch",
      {},
      data<{ matchId: string }>,
      access(id, signal),
    ),
  invitationCount: (id: string, signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/invitation-count",
      (body) => invitationCountSchema.parse(object(body).data),
      access(id, signal),
    ),
  friends: (id: string, signal: AbortSignal) =>
    api.get(CORE_PATH + "/friends", data<CoreSocial>, access(id, signal)),
  search: (id: string, q: string, signal: AbortSignal) =>
    api.get(
      CORE_PATH + "/players?" + new URLSearchParams({ q }),
      data<CorePlayer[]>,
      access(id, signal),
    ),
  social: (
    id: string,
    userId: string,
    action: "request" | "accept" | "remove" | "block" | "unblock",
    signal: AbortSignal,
  ) =>
    api.post(
      CORE_PATH + "/friends",
      { userId, action },
      data<{ id: string }>,
      access(id, signal),
    ),
};
