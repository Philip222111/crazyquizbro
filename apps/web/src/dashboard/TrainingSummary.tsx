import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { TrainingStatistics } from "@mindclash/shared/training";
import { useI18n } from "../i18n/LanguageProvider";
import { Button, Card } from "../components/ui";
import { errorLabel } from "../match/api";
import { trainingApi } from "../training/api";
import { RepeatTraining } from "../training/RepeatTraining";

export default function TrainingSummary({ account }: { account: string }) {
  const { t, label, locale } = useI18n();
  const [stats, setStats] = useState<TrainingStatistics>();
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void trainingApi.statistics(account, controller.signal).then(
      (value) => {
        if (!controller.signal.aborted) setStats(value);
      },
      (failure: unknown) => {
        if (!controller.signal.aborted) setError(errorLabel(failure));
      },
    );
    return () => controller.abort();
  }, [account, attempt]);

  return (
    <Card className="dash-widget">
      <h2 className="widget-title">{t("Deine Trainingsstatistik")}</h2>
      {error ? (
        <div>
          <p role="alert">{label(error)}</p>
          <Button
            variant="outline"
            onClick={() => {
              setError(undefined);
              setAttempt(attempt + 1);
            }}
          >
            {t("Erneut laden")}
          </Button>
        </div>
      ) : !stats ? (
        <p role="status">{t("Wird geladen …")}</p>
      ) : !stats.matches ? (
        <p>{t("Noch keine abgeschlossenen Trainings.")}</p>
      ) : (
        <>
          <dl className="dash-player-facts">
            <div>
              <dt>{t("Matches")}</dt>
              <dd>{stats.matches.toLocaleString(locale)}</dd>
            </div>
            <div>
              <dt>{t("Punkterekord")}</dt>
              <dd>{stats.bestScore.toLocaleString(locale)}</dd>
            </div>
          </dl>
          {stats.latest && (
            <div className="ds-actions">
              <Link to={"/match/" + stats.latest.matchId}>
                {t("Letztes Ergebnis ·")}{" "}
                {stats.latest.total.toLocaleString(locale)} {t("Punkte")}
              </Link>
              <RepeatTraining
                account={account}
                matchId={stats.latest.matchId}
              />
            </div>
          )}
        </>
      )}
    </Card>
  );
}
