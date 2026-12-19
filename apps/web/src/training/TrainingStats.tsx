import { useI18n } from "../i18n/LanguageProvider";
import { categoryName } from "../i18n/categories";
import { difficultyLabels } from "../i18n/questionLabels";
import { Link } from "react-router-dom";
import type { TrainingStatistics } from "@mindclash/shared/training";
import { Button } from "../components/ui";

const percent = (count: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(count);
export function TrainingStats({
  stats,
  repeat,
  busy,
}: {
  stats?: TrainingStatistics;
  repeat: (id: string) => void;
  busy: boolean;
}) {
  const { t, label, locale } = useI18n();
  if (!stats) return null;
  return (
    <section className="training-panel" aria-labelledby="training-statistics">
      <h2 id="training-statistics">{t("Deine Trainingsstatistik")}</h2>
      {!stats.matches ? (
        <p>{t("Noch keine abgeschlossenen Trainings.")}</p>
      ) : (
        <>
          <dl className="training-stats">
            <div>
              <dt>{t("Matches")}</dt>
              <dd>{stats.matches}</dd>
            </div>
            <div>
              <dt>{t("Genauigkeit")}</dt>
              <dd>
                {stats.accuracy === null
                  ? "–"
                  : percent(stats.accuracy, locale)}
              </dd>
            </div>
            <div>
              <dt>{t("Punkterekord")}</dt>
              <dd>{stats.bestScore}</dd>
            </div>
            <div>
              <dt>{t("Längste Combo")}</dt>
              <dd>{stats.longestCombo}</dd>
            </div>
            <div>
              <dt>{t("Antwortzeit im Mittel")}</dt>
              <dd>
                {stats.averageMs === null
                  ? "–"
                  : (stats.averageMs / 1000).toLocaleString(locale, {
                      maximumFractionDigits: 1,
                    }) + " s"}
              </dd>
            </div>
            <div>
              <dt>{t("Bot-Duelle")}</dt>
              <dd>
                {stats.wins} {t("Siege ·")} {stats.losses} {t("Niederlagen ·")}{" "}
                {stats.draws} {t("remis")}
              </dd>
            </div>
          </dl>
          <p>
            {stats.correct} {t("richtig ·")} {stats.incorrect} {t("falsch ·")}{" "}
            {stats.timeout} {t("Timeout")}
          </p>
          {stats.recommendation && (
            <p className="training-muted">
              {t("Deine letzten Duelle sprechen für eine")}{" "}
              {stats.recommendation === "easier" ? t("tiefere") : t("höhere")}{" "}
              {t("Bot-Schwierigkeit.")}
            </p>
          )}
          {stats.latest && (
            <div className="training-actions">
              <Link to={"/match/" + stats.latest.matchId}>
                {t("Letztes Ergebnis ·")} {stats.latest.total} {t("Punkte")}
              </Link>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => repeat(stats.latest!.matchId)}
              >
                {t("Letztes Training wiederholen")}
              </Button>
            </div>
          )}
          <details>
            <summary>
              {t("Auswertung nach Kategorie und Schwierigkeit")}
            </summary>
            <ul className="training-grades">
              {stats.categories.map((row) => (
                <li key={row.id}>
                  {categoryName(row.slug, locale, row.name)}{" "}
                  <strong>
                    {row.correct} / {row.total}
                  </strong>
                </li>
              ))}
              {stats.difficulties.map((row) => (
                <li key={row.difficulty}>
                  {label(difficultyLabels[row.difficulty])}{" "}
                  <strong>
                    {row.correct} / {row.total}
                  </strong>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </section>
  );
}
