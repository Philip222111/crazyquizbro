import { useEffect, useState } from "react";
import type { TrainingStatistics } from "@mindclash/shared/training";
import { ApiClientError } from "../api-client";
import { Card, Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { trainingApi } from "../training/api";

export function TrainingSummary({ account }: { account: string }) {
  const { t, locale } = useI18n();
  const [stats, setStats] = useState<
    TrainingStatistics | "error" | "unavailable"
  >();
  const [request, setRequest] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    trainingApi.statistics(account, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setStats(data);
      },
      (reason: unknown) => {
        if (!controller.signal.aborted)
          setStats(
            reason instanceof ApiClientError && reason.status === 404
              ? "unavailable"
              : "error",
          );
      },
    );
    return () => controller.abort();
  }, [account, request]);
  if (stats === "unavailable") return null;
  return (
    <Card className="profile-training-summary">
      <h2>{t("Deine Trainingsstatistik")}</h2>
      {stats === "error" ? (
        <div role="alert">
          <p>{t("Die Daten konnten nicht geladen werden.")}</p>
          <Button
            variant="outline"
            onClick={() => {
              setStats(undefined);
              setRequest(request + 1);
            }}
          >
            {t("Erneut laden")}
          </Button>
        </div>
      ) : !stats ? (
        <p role="status">{t("Wird geladen …")}</p>
      ) : stats.matches === 0 ? (
        <p>{t("Noch keine abgeschlossenen Trainings.")}</p>
      ) : (
        <dl>
          <div>
            <dt>{t("Matches")}</dt>
            <dd>{stats.matches.toLocaleString(locale)}</dd>
          </div>
          <div>
            <dt>{t("Genauigkeit")}</dt>
            <dd>
              {stats.accuracy === null
                ? "–"
                : new Intl.NumberFormat(locale, {
                    style: "percent",
                    maximumFractionDigits: 1,
                  }).format(stats.accuracy)}
            </dd>
          </div>
          <div>
            <dt>{t("Punkterekord")}</dt>
            <dd>{stats.bestScore?.toLocaleString(locale) ?? "–"}</dd>
          </div>
        </dl>
      )}
    </Card>
  );
}
