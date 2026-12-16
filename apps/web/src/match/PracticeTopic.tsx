import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ReviewEntry } from "@mindclash/shared/game";
import { Button } from "../components/ui";
import { categoryName } from "../i18n/categories";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, matchApi, uncertain } from "./api";

export function PracticeTopic({
  account,
  matchId,
  mistakes,
}: {
  account: string;
  matchId: string;
  mistakes: ReviewEntry[];
}) {
  const { t, locale, label } = useI18n();
  const navigate = useNavigate();
  const pending = useRef<AbortController>(undefined);
  const request = useRef<string>(undefined);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  useEffect(() => () => pending.current?.abort(), []);
  const counts = new Map<string, number>();
  for (const { topic } of mistakes)
    counts.set(topic.id, (counts.get(topic.id) ?? 0) + 1);
  const [chosen] = [...mistakes].sort(
    (a, b) => counts.get(b.topic.id)! - counts.get(a.topic.id)!,
  );
  if (!chosen) return null;
  const { topic } = chosen;
  const missed = mistakes.filter((item) => item.topic.id === topic.id);
  const timeouts = missed.filter((item) => item.outcome === "TIMEOUT").length;
  async function start() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    request.current ??= crypto.randomUUID();
    setBusy(true);
    setFailure(undefined);
    try {
      const ack = await matchApi.practice(
        account,
        matchId,
        topic.id,
        request.current,
        controller.signal,
      );
      if (!controller.signal.aborted) void navigate("/match/" + ack.matchId);
    } catch (error) {
      if (!controller.signal.aborted) {
        if (!uncertain(error)) request.current = undefined;
        setFailure(errorLabel(error));
      }
    } finally {
      pending.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <section className="review-practice">
      <strong>
        {categoryName(topic.slug, locale, topic.name)} · {t("Falsch")}{" "}
        {missed.length - timeouts} · {t("Timeout")} {timeouts}
      </strong>
      <p>
        {missed.length > 1
          ? t(
              "Du hast hier mindestens zwei Fragen verpasst. Übe mit fünf anderen Fragen ohne Rangwirkung.",
            )
          : t("{count} Fragen · {seconds} Sekunden pro Frage · ungewertet", {
              count: 5,
              seconds: 15,
            })}
      </p>
      <Button variant="outline" disabled={busy} onClick={() => void start()}>
        {t("Thema üben")}
      </Button>
      {failure && <p role="alert">{label(failure)}</p>}
    </section>
  );
}
