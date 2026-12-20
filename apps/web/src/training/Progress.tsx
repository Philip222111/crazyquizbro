import { getCategoryRoots } from "../system-data";
import { useRead } from "../app/useRead";
import { topicPlayable } from "../app/topicAvailability";
import { categoryName } from "../i18n/categories";
import type { Learning } from "@mindclash/shared/learning";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n/LanguageProvider";
import { learningText } from "../i18n/learning";
import { useLearning } from "./useLearning";
import "./learning.css";

export function LearningRetry({
  status,
}: {
  status: ReturnType<typeof useLearning>;
}) {
  const { t, label } = useI18n();
  if (!status.owner) return null;
  return status.error ? (
    <div role="alert">
      {label(status.error)}{" "}
      <button
        type="button"
        className="ds-button ds-button--outline"
        onClick={status.reload}
      >
        {t("Erneut laden")}
      </button>
    </div>
  ) : null;
}

export default function Goals() {
  const { locale, t } = useI18n();
  const text = learningText[locale];
  const status = useLearning();
  const data = status.value;
  const { value: roots } = useRead(
    (signal) => getCategoryRoots(signal),
    data ? "goals" : "",
  );
  if (!data || status.error) return <LearningRetry status={status} />;
  const playable = roots?.filter((w) => topicPlayable(w, locale));
  const day = Math.floor(Date.parse(data.asOf) / 86_400_000);
  // Keep the daily suggestion stable on reload and prefer a different world
  // when the remaining objective is breadth.
  const monday = day - ((day + 3) % 7);
  const visited = new Set(
    data.worlds
      .filter((w) => Date.parse(w.last) >= monday * 86_400_000)
      .map((w) => w.id),
  );
  const daily = playable?.length ? playable[day % playable.length] : undefined;
  const goals = [
    [text.daily, data.today, 1],
    [text.week, data.weekDays, 3],
    [text.breadth, data.weekWorlds, 3],
  ] as const;
  const stars = goals.filter(([, count, goal]) => count >= goal).length;
  const next = goals.find(([, count, goal]) => count < goal);
  const topic =
    next?.[0] === text.breadth
      ? playable?.find((w) => !visited.has(w.id))
      : daily;
  return (
    <section className="study-panel goal-panel">
      <header>
        <h2>{next ? text.goal : t("Erreicht")}</h2>
        <strong>
          <Star size={18} aria-hidden fill={stars ? "currentColor" : "none"} />{" "}
          {text.star} · {stars}/3
        </strong>
      </header>
      <ul>
        {goals.map(([title, count, target]) => (
          <li key={title}>
            <span>{title}</span>
            <progress
              aria-label={title}
              value={Math.min(count, target)}
              max={target}
            />
            <b>
              {Math.min(count, target)}/{target}
            </b>
          </li>
        ))}
      </ul>
      <footer>
        <small>{text.reset}</small>
        <Link
          className="ds-button ds-button--outline"
          to={
            topic
              ? "/play?modus=training&welt=" + topic.id
              : next?.[0] === text.breadth
                ? "/universe"
                : "/play?modus=training"
          }
        >
          {topic
            ? categoryName(topic.slug, locale, topic.name) +
              " · 5 " +
              t("Fragen")
            : next?.[0] === text.breadth
              ? t("Wissenswelten")
              : t("Training öffnen")}
        </Link>
      </footer>
    </section>
  );
}

export function WorldProgress({ row }: { row?: Learning["worlds"][number] }) {
  const { locale } = useI18n();
  if (!row) return null;
  const text = learningText[locale];
  const ratio = new Intl.NumberFormat(locale, { style: "percent" }).format(
    row.correct / row.facts,
  );
  return (
    <span className="study-world">
      {text.topics} {row.topics} · {row.correct}/{row.facts} ({ratio})
      {row.mastered
        ? " · " + text.known
        : row.facts < 10
          ? " · " + text.sample
          : ""}
      <small>{text.facts}</small>
    </span>
  );
}

export function ModeBest({ id, value }: { id: string; value?: Learning }) {
  const { locale, t } = useI18n();
  const text = learningText[locale];
  const record = value?.records.find((r) => r.mode.toLowerCase() === id);
  if (id === "pyramid" && value?.pyramid)
    return (
      <small>
        {text.best} · {t("Erreichte Stufe")} {value.pyramid}/15
      </small>
    );
  return record ? (
    <small>
      {text.best} · {record.score} {t("Punkte")} · {record.count} ×{" "}
      {record.seconds} {t("s")}
      {record.teamSize ? " · " + record.teamSize + "v" + record.teamSize : ""}
    </small>
  ) : null;
}
