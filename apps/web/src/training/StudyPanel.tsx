import { personalSeasonSchema } from "@mindclash/shared/game";
import { coreApi } from "../app/core-api";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Learning } from "@mindclash/shared/learning";
import {
  trainingModeCatalog,
  type TrainingMode,
} from "@mindclash/shared/training";
import { useI18n } from "../i18n/LanguageProvider";
import { learningText } from "../i18n/learning";
import { categoryName } from "../i18n/categories";
import { useCoreFeatures } from "../app/CoreFeatures";
import { useRead } from "../app/useRead";
import { topicPlayable } from "../app/topicAvailability";
import { getCategoryRoots } from "../system-data";
import { PilotReaction } from "../match/PilotReaction";
import { useLearning } from "./useLearning";
import { LearningRetry, WorldProgress } from "./Progress";
import { DueReview } from "./DueReview";

function Accuracy({ value, compact }: { value: Learning; compact: boolean }) {
  const { locale, t } = useI18n();
  const text = learningText[locale];
  const { value: available } = useRead(
    (signal) => getCategoryRoots(signal),
    value.worlds.length ? "topics" : "",
  );
  const sorted = [...value.worlds].sort(
    (a, b) => a.correct / a.facts - b.correct / b.facts || b.facts - a.facts,
  );
  const playable = (id: string) =>
    available?.some((w) => w.id === id && topicPlayable(w, locale));
  const suggested = sorted.find((w) => w.facts >= 10 && playable(w.id));
  const name = (w: Learning["worlds"][number]) =>
    categoryName(w.slug, locale, w.name);
  return (
    <>
      {suggested ? (
        <div>
          <p>{text.weak}</p>
          <Link
            className="ds-button ds-button--primary"
            to={"/play?modus=training&welt=" + suggested.id}
          >
            {t("Training öffnen")} · {name(suggested)} · {suggested.correct}/
            {suggested.facts}
          </Link>
        </div>
      ) : (
        <Link
          className="ds-button ds-button--outline"
          to="/play?modus=training"
        >
          {t("Training öffnen")}
        </Link>
      )}
      {!compact &&
        (sorted.length ? (
          <details open={sorted.length < 4}>
            <summary>
              {t("Wissen nach Welt")} · {sorted.length}
            </summary>
            <p>{text.criteria}</p>
            <ul>
              {sorted.map((w) => (
                <li key={w.id}>
                  <div>
                    <strong>{name(w)}</strong>
                    <WorldProgress row={w} />
                    <small>
                      {text.last} ·{" "}
                      {new Date(w.last).toLocaleDateString(locale)} ·{" "}
                      {w.sessions} {t("Matches")}
                    </small>
                  </div>
                  {playable(w.id) && (
                    <Link to={"/play?modus=training&welt=" + w.id}>
                      {t("Training öffnen")}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <p>{text.first}</p>
        ))}
    </>
  );
}

function Trends({
  value,
  position,
  owner,
}: {
  value: Learning;
  position?: number;
  owner: string;
}) {
  const { locale, t } = useI18n();
  const text = learningText[locale];
  const [period, select] = useState<keyof Learning["trends"]>("week");
  const trend = value.trends[period];
  const season = useRead(
    async (signal) =>
      personalSeasonSchema.parse(await coreApi.season(signal, owner)),
    period === "season" && position !== undefined ? owner + value.asOf : "",
  ).value;
  const place = period === "season" ? season?.own?.position : position;
  return (
    <details>
      <summary>
        {t("Ranked-Punkte")} · {text.season} · {t("Siege")}{" "}
        {Math.min(3, value.seasonWins)}/3
      </summary>
      <label>
        {t("Rating")}{" "}
        <select
          value={period}
          onChange={(e) => select(e.target.value as keyof Learning["trends"])}
        >
          <option value="week">{text.seven}</option>
          <option value="month">{text.month}</option>
          <option value="season">{text.season}</option>
        </select>
      </label>
      {trend?.matches ? (
        <p>
          {trend.before} → <strong>{trend.after}</strong> (
          {new Intl.NumberFormat(locale, { signDisplay: "always" }).format(
            trend.delta,
          )}
          ) · {trend.matches} {t("Matches")}{" "}
          {trend.matches < 3 && " · " + text.sample}
        </p>
      ) : (
        <p>{text.noRank}</p>
      )}
      {place !== undefined && (
        <p>
          {t("Platz")} · {place}
        </p>
      )}
    </details>
  );
}
function Pace({ rows }: { rows: Learning["pace"] }) {
  const { t, locale, label } = useI18n();
  const text = learningText[locale];
  return rows.length ? (
    <details>
      <summary>
        {text.pace} · {text.month}
      </summary>
      <p>{text.median}</p>
      <ul>
        {rows.map((row) => (
          <li key={row.mode + row.seconds}>
            <div>
              <strong>
                {row.mode === "RANKED"
                  ? t("Ranked")
                  : row.mode === "UNRANKED"
                    ? t("Unranked")
                    : label(
                        trainingModeCatalog[row.mode as TrainingMode]?.name ??
                          "Training",
                      )}{" "}
                · {row.seconds} {t("s")}
              </strong>
              <small>
                {text.answers} {row.answered} · {t("Falsch")} {row.incorrect} ·{" "}
                {t("Timeout")} {row.timeouts}
              </small>
            </div>
            <div>
              <b>
                {row.median === null
                  ? "—"
                  : (row.median / 1000).toLocaleString(locale) + " " + t("s")}
              </b>
              {row.answered < 10 && <small>{text.sample}</small>}
            </div>
          </li>
        ))}
      </ul>
    </details>
  ) : null;
}
export function StudyPanel({
  openReview,
  position,
  matchId,
  perfect,
}: {
  position?: number;
  openReview?: () => void;
  matchId?: string;
  perfect?: boolean;
}) {
  const { t, locale } = useI18n();
  const { online, training } = useCoreFeatures();
  const text = learningText[locale];
  const status = useLearning();
  const { value, owner } = status;
  const compact = !!matchId;
  if (!training) return null;
  if (!owner)
    return compact ? (
      <div className="study-panel">
        <p>
          {perfect
            ? text.perfect
            : t("Melde dich für deine Spielstatistik an.")}
        </p>
        <Link to="/universe">{t("Wissenswelten")}</Link>
      </div>
    ) : null;
  if (!value || status.error) return <LearningRetry status={status} />;
  const record = value.records.find((r) => r.matchId === matchId && r.improved);
  return (
    <section className="study-panel">
      {record && (
        <header>
          <PilotReaction mood="record" />
          <h2>
            {text.newBest} · {record.score} {t("Punkte")}
          </h2>
        </header>
      )}
      <h2>
        {perfect ? text.perfect : compact ? text.goal : t("Wissen nach Welt")}
      </h2>
      {!compact && (
        <small>
          {text.perfect} (≥ 5/5) · {value.perfect}
        </small>
      )}
      {(!compact || !perfect) && (
        <DueReview key={owner + locale} owner={owner} />
      )}
      {openReview && (
        <button
          type="button"
          className="ds-button ds-button--outline"
          onClick={openReview}
        >
          {t("Antworten ansehen")}
        </button>
      )}
      <Accuracy value={value} compact={compact} />
      {compact ? (
        <Link to="/universe">{t("Wissenswelten")}</Link>
      ) : (
        <>
          {online && <Trends value={value} position={position} owner={owner} />}
          <Pace rows={value.pace} />
        </>
      )}
    </section>
  );
}
