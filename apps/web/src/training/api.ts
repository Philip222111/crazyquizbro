import { learningSchema } from "@mindclash/shared/learning";
import {
  ackResponseSchema,
  availabilitySchema,
  catalogSchema,
  statisticsResponseSchema,
} from "@mindclash/shared/responses";
import { TRAINING_PATH, type TrainingConfig } from "@mindclash/shared/training";
import { api, object, ApiClientError } from "../api-client";

const decode =
  <T>(schema: { parse: (value: unknown) => T }) =>
  (value: unknown) => {
    const response = object(value);
    if (response.success !== true) throw new ApiClientError("invalid");
    return schema.parse(response.data);
  };
const access = (id: string, signal?: AbortSignal) => ({
  authenticated: true,
  expectedAccount: id,
  signal,
  retry: false,
});
export const trainingApi = {
  learning: (id: string, signal: AbortSignal) =>
    api.get(
      TRAINING_PATH + "/learning",
      decode(learningSchema),
      access(id, signal),
    ),
  catalog: (id: string, signal: AbortSignal) =>
    api.get(
      TRAINING_PATH + "/catalog",
      decode(catalogSchema),
      access(id, signal),
    ),
  statistics: (id: string, signal: AbortSignal) =>
    api.get(
      TRAINING_PATH + "/statistics",
      decode(statisticsResponseSchema),
      access(id, signal),
    ),
  available: (id: string, config: TrainingConfig, signal: AbortSignal) =>
    api.post(
      TRAINING_PATH + "/availability",
      config,
      decode(availabilitySchema(config.questionCount)),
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
      decode(ackResponseSchema),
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
      decode(ackResponseSchema),
      access(id, signal),
    ),
};
