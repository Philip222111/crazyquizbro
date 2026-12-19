import type { Learning } from "@mindclash/shared/learning";
import { useAuth } from "../auth/AuthProvider";
import { useCoreFeatures } from "../app/CoreFeatures";
import { useRead } from "../app/useRead";
import { trainingApi } from "./api";

function nextCheck(snapshot?: Learning) {
  const hour = 3600_000;
  if (!snapshot) return 5 * 60_000;
  return Math.min(
    6 * hour,
    24 * hour - (Date.parse(snapshot.asOf) % (24 * hour)) + 250,
  );
}

export function useLearning(enabled = true) {
  const { state } = useAuth();
  const { training } = useCoreFeatures();
  const owner =
    training && enabled && state.status === "authenticated"
      ? state.user.id
      : "";
  return {
    owner,
    ...useRead(
      (signal) => trainingApi.learning(owner, signal),
      owner,
      nextCheck,
    ),
  };
}
