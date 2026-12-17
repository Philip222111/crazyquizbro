import { useEffect, useRef, useState } from "react";
import type { TrainingConfig } from "@mindclash/shared/training";
import { trainingApi } from "../training/api";
import { errorLabel } from "../match/api";

type PoolResult = {
  key: string;
  available?: number;
  error?: string;
};

// Time limits can change question eligibility. Never reuse an ordinary pool for Blitz.
export function useTrainingAvailability(
  account: string,
  config?: TrainingConfig,
) {
  const [result, setResult] = useState<PoolResult>();
  const [attempt, retry] = useState(0);
  const key = config
    ? JSON.stringify([
        account,
        config.language,
        config.answerMs,
        config.difficulties,
        config.rootIds,
        config.categoryIds,
        attempt,
      ])
    : undefined;
  const latest = useRef(config);
  latest.current = config;
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const request = latest.current;
      if (!request) return;
      void trainingApi.available(account, request, controller.signal).then(
        ({ available }) => {
          if (!controller.signal.aborted) setResult({ key, available });
        },
        (error: unknown) => {
          if (!controller.signal.aborted)
            setResult({ key, error: errorLabel(error) });
        },
      );
    }, 160);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [account, key]);
  const current = key && result?.key === key ? result : undefined;
  return {
    available: current?.available,
    error: current?.error,
    reload: () => retry((n) => n + 1),
  };
}
