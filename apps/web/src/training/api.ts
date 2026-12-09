import {
  TRAINING_PATH,
  type BotSummary,
  type TrainingAvailability,
  type TrainingConfig,
  type TrainingStatistics,
  type trainingPresets,
} from "@mindclash/shared/training";
import type { GameAck } from "@mindclash/shared/game";
import { api, object } from "../api-client";

type Catalog = { bots: BotSummary[]; presets: typeof trainingPresets };
const data = <T>(value: unknown) => object(object(value).data) as unknown as T;
const access = (id: string, signal?: AbortSignal) => ({
  authenticated: true,
  expectedAccount: id,
  signal,
  retry: false,
});
export const trainingApi = {
  catalog: (id: string, signal: AbortSignal) =>
    api.get(TRAINING_PATH + "/catalog", data<Catalog>, access(id, signal)),
  statistics: (id: string, signal: AbortSignal) =>
    api.get(
      TRAINING_PATH + "/statistics",
      data<TrainingStatistics>,
      access(id, signal),
    ),
  available: (id: string, config: TrainingConfig, signal: AbortSignal) =>
    api.post(
      TRAINING_PATH + "/availability",
      config,
      data<TrainingAvailability>,
      access(id, signal),
    ),
  start: (
    id: string,
    config: TrainingConfig,
    requestId: string,
    signal: AbortSignal,
  ) =>
    api.post(
      TRAINING_PATH + "/matches",
      { config, requestId },
      data<GameAck>,
      access(id, signal),
    ),
  repeat: (
    id: string,
    matchId: string,
    requestId: string,
    signal: AbortSignal,
  ) =>
    api.post(
      TRAINING_PATH + "/matches/" + encodeURIComponent(matchId) + "/repeat",
      { requestId },
      data<GameAck>,
      access(id, signal),
    ),
};
