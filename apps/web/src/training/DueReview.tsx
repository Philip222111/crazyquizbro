import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  trainingConfigSchema,
  type TrainingConfig,
} from "@mindclash/shared/training";
import { useI18n } from "../i18n/LanguageProvider";
import { learningText } from "../i18n/learning";
import { Button } from "../components/ui";
import { errorLabel, uncertain } from "../match/api";
import { trainingApi } from "./api";

export function DueReview({ owner }: { owner: string }) {
  const { locale, t, label } = useI18n();
  const text = learningText[locale];
  const navigate = useNavigate();
  const pending = useRef<AbortController>(undefined);
  const attempt = useRef<{ id: string; config: TrainingConfig }>(undefined);
  const [busy, setBusy] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [failure, setFailure] = useState<string>();
  useEffect(() => () => pending.current?.abort(), []);
  async function start() {
    if (pending.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    setBusy(true);
    setEmpty(false);
    setFailure(undefined);
    try {
      if (!attempt.current) {
        const config = trainingConfigSchema.parse({
          language: locale,
          trainingMode: "SOLO_STANDARD",
          questionCount: 1,
          reviewMistakes: true,
          spacedReview: true,
        });
        const { maximum } = await trainingApi.available(owner, config, signal);
        if (signal.aborted) return;
        if (maximum === 0) {
          setEmpty(true);
          return;
        }
        attempt.current = {
          id: crypto.randomUUID(),
          config: { ...config, questionCount: Math.min(5, maximum) },
        };
      }
      const { id, config } = attempt.current;
      const ack = await trainingApi.start(owner, config, id, signal);
      if (!signal.aborted) void navigate("/match/" + ack.matchId);
    } catch (error) {
      if (!signal.aborted) {
        if (!uncertain(error)) attempt.current = undefined;
        setFailure(errorLabel(error));
      }
    } finally {
      pending.current = undefined;
      if (!signal.aborted) setBusy(false);
    }
  }
  return (
    <div className="study-review">
      <p>{text.timing}</p>
      <Button variant="outline" disabled={busy} onClick={() => void start()}>
        {text.practice} · 1–5 · {t("Ohne Rangpunkte")}
      </Button>
      {empty && <p role="status">{text.none}</p>}
      {failure && <p role="alert">{label(failure)}</p>}
    </div>
  );
}
