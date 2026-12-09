import { Link } from "react-router-dom";
import type { TrainingStatistics } from "@mindclash/shared/training";
import { Button } from "../components/ui";

const percent = (count: number) =>
  new Intl.NumberFormat("de-CH", {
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
  if (!stats) return null;
  return (
    <section className="training-panel" aria-labelledby="training-statistics">
      <h2 id="training-statistics">Deine Trainingsstatistik</h2>
      {!stats.matches ? (
        <p>Noch keine abgeschlossenen Trainings.</p>
      ) : (
        <>
          <dl className="training-stats">
            <div>
              <dt>Matches</dt>
              <dd>{stats.matches}</dd>
            </div>
            <div>
              <dt>Genauigkeit</dt>
              <dd>{stats.accuracy === null ? "–" : percent(stats.accuracy)}</dd>
            </div>
            <div>
              <dt>Punkterekord</dt>
              <dd>{stats.bestScore}</dd>
            </div>
            <div>
              <dt>Längste Combo</dt>
              <dd>{stats.longestCombo}</dd>
            </div>
            <div>
              <dt>Antwortzeit im Mittel</dt>
              <dd>
                {stats.averageMs === null
                  ? "–"
                  : (stats.averageMs / 1000).toLocaleString("de-CH", {
                      maximumFractionDigits: 1,
                    }) + " s"}
              </dd>
            </div>
            <div>
              <dt>Bot-Duelle</dt>
              <dd>
                {stats.wins} Siege · {stats.losses} Niederlagen · {stats.draws}{" "}
                remis
              </dd>
            </div>
          </dl>
          <p>
            {stats.correct} richtig · {stats.incorrect} falsch · {stats.timeout}{" "}
            Timeout
          </p>
          {stats.recommendation && (
            <p className="training-muted">
              Deine letzten Duelle sprechen für eine{" "}
              {stats.recommendation === "easier" ? "tiefere" : "höhere"}{" "}
              Bot-Schwierigkeit.
            </p>
          )}
          {stats.latest && (
            <div className="training-actions">
              <Link to={"/match/" + stats.latest.matchId}>
                Letztes Ergebnis · {stats.latest.total} Punkte
              </Link>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => repeat(stats.latest!.matchId)}
              >
                Letztes Training wiederholen
              </Button>
            </div>
          )}
          <details>
            <summary>Auswertung nach Kategorie und Schwierigkeit</summary>
            <ul className="training-grades">
              {stats.categories.map((row) => (
                <li key={row.id}>
                  {row.name}{" "}
                  <strong>
                    {row.correct} / {row.total}
                  </strong>
                </li>
              ))}
              {stats.difficulties.map((row) => (
                <li key={row.difficulty}>
                  {row.difficulty}{" "}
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
