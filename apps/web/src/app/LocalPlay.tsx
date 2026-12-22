import { useEffect, useRef, useState } from "react";
import {
  Play,
  Bot,
  Zap,
  Coffee,
  Timer,
  Coins,
  ChevronDown,
  Library,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { masteryGoal } from "@mindclash/shared/game";
import { soloPresets } from "@mindclash/shared/training";
import {
  alternativeSelection,
  botCounts,
  botLevels,
  counts,
  difficulty,
  trainingConfig,
  trainingSelection,
  trainingFormat,
  type TrainingRequest,
} from "./trainingSelection";
import { useTrainingAvailability } from "./useTrainingAvailability";
import { Button, Card } from "../components/ui";
import { topicPlayable, topicSummary } from "./topicAvailability";
import { playAccess } from "../i18n/playAccess";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, uncertain } from "../match/api";
import { trainingApi } from "../training/api";
import { useCoreWorlds, flattenWorlds } from "./CoreWorlds";
import { OpenTriviaCredit } from "./QuestionLanguage";

function savedOptions(account: string): unknown {
  try {
    return JSON.parse(
      localStorage.getItem("mindclash.core." + account + ".training") ?? "{}",
    );
  } catch {
    return undefined;
  }
}

export function LocalPlay({
  account,
  request,
}: {
  account: string;
  request: TrainingRequest;
}) {
  const { t, label, locale: language, busy: languageBusy } = useI18n();
  const navigate = useNavigate();
  const worlds = useCoreWorlds();
  const [saved] = useState(() => savedOptions(account));
  const [format, setFormat] = useState(() => trainingFormat(saved, request));
  const [selection, setSelection] = useState(() =>
    trainingSelection(saved, request),
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const pending = useRef<{ key: string; id: string } | undefined>(undefined);
  const running = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => running.current?.abort(), []);
  useEffect(() => {
    try {
      localStorage.setItem(
        "mindclash.core." + account + ".training",
        JSON.stringify({ ...selection, format }),
      );
    } catch {
      /* Preference stays available for the current visit. */
    }
  }, [account, selection, format]);
  const topics = flattenWorlds(worlds.nodes ?? []);
  const topic = topics.find(({ id }) => id === selection.topic);
  const count =
    format === "sprint" ? soloPresets.sprint.questionCount : selection.count;
  const formats = {
    bots: "15 Sekunden pro Frage · Standard-Punkte",
    sprint: "Blitz · 5 Fragen, je 5 Sekunden",
    relaxed: "Entspannt · 2 Minuten, nur richtige Antworten zählen",
  } as const;
  const config = languageBusy
    ? undefined
    : trainingConfig(selection, format, language, topic);
  const checked = useTrainingAvailability(account, config);
  // The discovery count cannot establish eligibility for this language and timer.
  // Check the broader world separately, without replacing the selected topic.
  const parent =
    topic?.parentId &&
    checked.available !== undefined &&
    checked.available < count
      ? topics.find((item) => item.id === topic.parentId)
      : undefined;
  const parentSelection = parent && {
    ...selection,
    topic: parent.id,
    count: 5 as const,
    level: "all" as const,
  };
  const parentPool = useTrainingAvailability(
    account,
    parentSelection && !languageBusy
      ? trainingConfig(parentSelection, format, language, parent)
      : undefined,
  );
  const invalid = !!selection.topic && !!worlds.nodes && !topic;
  const alternative = invalid
    ? { ...selection, topic: "", count: 5 as const, level: "all" as const }
    : checked.available !== undefined
      ? alternativeSelection(selection, count, checked.available)
      : undefined;
  const samePool =
    alternative &&
    alternative.topic === selection.topic &&
    alternative.level === selection.level;
  const broader = useTrainingAvailability(
    account,
    alternative && !languageBusy && !samePool
      ? trainingConfig(alternative, format, language)
      : undefined,
  );
  const shortOnSprint =
    format === "sprint" &&
    checked.available !== undefined &&
    checked.available < count;
  const relaxed = useTrainingAvailability(
    account,
    shortOnSprint && !languageBusy && !invalid
      ? trainingConfig({ ...selection, count: 5 }, "relaxed", language, topic)
      : undefined,
  );
  const availability = !invalid && !checked.error && (
    <p role="status" className="training-availability">
      {format !== "bots" && <Library size={19} aria-hidden />}
      {checked.available !== undefined
        ? t("{count} Fragen für diese Auswahl verfügbar.", {
            count: checked.available,
          })
        : t("Fragenbestand wird geprüft …")}
    </p>
  );
  const canStart = !!config && (checked.available ?? 0) >= count;
  async function launch() {
    if (!config || !canStart || running.current) return;
    const selectionKey = JSON.stringify(config);
    const controller = new AbortController();
    running.current = controller;
    if (pending.current?.key !== selectionKey)
      pending.current = { key: selectionKey, id: crypto.randomUUID() };
    setBusy(true);
    setNotice("");
    try {
      const match = await trainingApi.start(
        account,
        config,
        pending.current.id,
        controller.signal,
      );
      if (!controller.signal.aborted) void navigate("/match/" + match.matchId);
    } catch (error) {
      if (!controller.signal.aborted) {
        if (!uncertain(error)) pending.current = undefined;
        setNotice(errorLabel(error));
      }
    } finally {
      running.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <Card className="core-panel core-setup training-setup">
      <div className="core-setup-head">
        <h2 id="training-heading">{t("Training einrichten")}</h2>
        {format === "bots" && availability}
      </div>
      <fieldset className="core-form" disabled={busy}>
        <div
          className="training-formats ds-segments"
          role="group"
          aria-labelledby="training-heading"
        >
          {(
            [
              ["bots", "Mit Bots", Bot],
              ["sprint", "Solo · Blitz", Zap],
              ["relaxed", "Solo · Entspannt", Coffee],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              data-sound="select"
              aria-pressed={format === id}
              onClick={() => setFormat(id)}
            >
              <Icon aria-hidden size={19} />
              {t(label)}
            </button>
          ))}
          <label className="training-select">
            <ChevronDown size={18} aria-hidden />
            <select
              aria-label={t("Trainingsvariante")}
              value={format}
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "bots" ||
                  value === "sprint" ||
                  value === "relaxed"
                )
                  setFormat(value);
              }}
            >
              <option value="bots">{t("Training mit Bots")}</option>
              <option value="sprint">{t("Solo · Blitz")}</option>
              <option value="relaxed">{t("Solo · Entspannt")}</option>
            </select>
          </label>
        </div>
        <p className="training-timer">
          <Timer size={19} aria-hidden />
          {t(formats[format])}
        </p>
        <label className="training-count">
          {t("Fragenanzahl")}
          <select
            value={count}
            disabled={format === "sprint"}
            onChange={(event) => {
              const count = counts.find(
                (item) => String(item) === event.target.value,
              );
              if (count) setSelection({ ...selection, count });
            }}
          >
            {counts.map((item) => (
              <option
                key={item}
                disabled={
                  checked.available !== undefined && checked.available < item
                }
              >
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Frageschwierigkeit")}
          <select
            value={selection.level}
            onChange={(event) => {
              const level = difficulty.find(
                ([id]) => id === event.target.value,
              )?.[0];
              if (level) setSelection({ ...selection, level });
            }}
          >
            {difficulty.map(([id, name]) => (
              <option key={id} value={id}>
                {label(name)}
              </option>
            ))}
          </select>
        </label>
        <label className="training-topic">
          {t("Thema")}
          <select
            value={topic?.id ?? ""}
            onChange={(event) =>
              setSelection({
                ...selection,
                topic: event.target.value,
                count: 5,
                level: "all",
              })
            }
          >
            <option value="">{t("Alle Wissenswelten")}</option>
            {topics.map((item) => (
              <option
                key={item.id}
                value={item.id}
                disabled={topicPlayable(item, language) === false}
              >
                {item.parentId ? "↳ " : ""}
                {item.name}
                {topicPlayable(item, language) === undefined &&
                  " · " + t("Bestand unbekannt")}
                {topicPlayable(item, language) === false &&
                  " · " + topicSummary(item, t("In Vorbereitung"), language)}
              </option>
            ))}
          </select>
        </label>
        {format === "bots" && (
          <div className="training-bots">
            <label>
              {t("Anzahl Computergegner")}
              <select
                value={selection.bots}
                onChange={(event) => {
                  const bots = botCounts.find(
                    (item) => String(item) === event.target.value,
                  );
                  if (bots) setSelection({ ...selection, bots });
                }}
              >
                {botCounts.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              {t("Stärke der Bots")}
              <select
                value={selection.opponent}
                onChange={(event) => {
                  const opponent = botLevels.find(
                    ([id]) => id === event.target.value,
                  )?.[0];
                  if (opponent) setSelection({ ...selection, opponent });
                }}
              >
                {botLevels.map(([id, name]) => (
                  <option key={id} value={id}>
                    {label(name)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {format !== "bots" && availability}
      </fieldset>
      {language === "en" && <OpenTriviaCredit />}
      {worlds.failed && (
        <p role="alert">
          {t("Die Wissenswelten konnten nicht geladen werden.")}{" "}
          <Button variant="outline" onClick={worlds.reload}>
            {t("Erneut laden")}
          </Button>
        </p>
      )}
      {invalid ? (
        <p role="alert">{t("Diese Seite ist nicht verfügbar.")}</p>
      ) : checked.error ? (
        <p role="alert">
          {label(checked.error)}{" "}
          <Button variant="outline" onClick={checked.reload}>
            {t("Erneut laden")}
          </Button>
        </p>
      ) : null}
      {shortOnSprint && (relaxed.available ?? 0) >= 5 && (
        <Button
          data-relaxed-fallback=""
          variant="outline"
          onClick={() => {
            setSelection({ ...selection, count: 5 });
            setFormat("relaxed");
          }}
        >
          {t("Solo · Entspannt")} · 5 {t("Fragen")}
        </Button>
      )}
      {parent && parentSelection && (parentPool.available ?? 0) >= 5 && (
        <Button
          data-parent-topic={parent.id}
          variant="outline"
          disabled={busy}
          onClick={() => setSelection(parentSelection)}
        >
          {playAccess[language].parent} · {parent.name} ·{" "}
          {t("5 Fragen · Alle Stufen")}
        </Button>
      )}
      {parent && parentPool.error && (
        <Button variant="outline" onClick={parentPool.reload}>
          {parent.name} · {t("Fragenbestand prüfen")}
        </Button>
      )}
      {alternative && (samePool || (broader.available ?? 0) >= 5) && (
        <Button variant="outline" onClick={() => setSelection(alternative)}>
          {!samePool && t("Alle Wissenswelten") + " · "}
          {samePool ? "5 " + t("Fragen") : t("5 Fragen · Alle Stufen")}
        </Button>
      )}
      {alternative && !samePool && broader.error && (
        <Button variant="outline" onClick={broader.reload}>
          {t("Fragenbestand prüfen")}
        </Button>
      )}
      {((checked.available !== undefined &&
        checked.available < 5 &&
        !alternative) ||
        (alternative &&
          !samePool &&
          broader.available !== undefined &&
          broader.available < 5)) && (
        <p>
          {t(
            "Für diese Konfiguration sind zu wenige freigegebene Fragen verfügbar.",
          )}
        </p>
      )}
      {notice && <p role="alert">{label(notice)}</p>}
      <p className="training-goal">
        <Coins aria-hidden size={22} />
        {count >= masteryGoal
          ? t(
              "Spielziel · 8 richtige Antworten in einer Partie bringen einmalig 10 zusätzliche Coins.",
            )
          : t("Für den Bonus brauchst du 10 oder 20 Fragen.")}
      </p>
      <Button
        className="ds-button--lg"
        loading={
          busy ||
          (!!config && checked.available === undefined && !checked.error)
        }
        disabled={!canStart}
        data-sound="launch"
        onClick={() => void launch()}
      >
        {!busy && canStart && <Play size={21} aria-hidden />}
        {busy ? t("Wird geladen …") : t("Spiel starten")}
      </Button>
    </Card>
  );
}
