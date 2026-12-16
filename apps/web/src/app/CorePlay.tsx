import { ModeSummary } from "./CoreOnlinePages";
import { playMode } from "./playMode";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Pyramid,
  Swords,
  Timer,
  Trophy,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  coreTrainingDifficulties,
  soloPresets,
  trainingConfigSchema,
  type TrainingAvailability,
} from "@mindclash/shared/training";
import { useAuth } from "../auth/AuthProvider";
import { useAuthAction } from "../auth/AuthFields";
import { authApi } from "../auth/auth-api";
import { Button, Card } from "../components/ui";
import { topicLanguages } from "./topicAvailability";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, uncertain } from "../match/api";
import { trainingApi } from "../training/api";
import { useCoreWorlds, flattenWorlds } from "./CoreWorlds";
import { useCoreFeatures } from "./CoreFeatures";
import { OnlinePlay } from "./OnlinePlay";
import { QuestionLanguageField, useQuestionLanguage } from "./QuestionLanguage";
import { PyramidEntry } from "../quizshow/PyramidEntry";
import "../dashboard/dashboard.css";
import "../dashboard/modes.css";
import "./core.css";
import "./play-art.css";

const modes = [
  ["pyramid", "Pyramide", "Die Quizshow über 15 Stufen.", Pyramid],
  ["training", "Training", "Trainiere gegen bis zu drei Bots.", Bot],
  ["unranked", "Unranked", "Tritt im Team ohne Rangwertung an.", Swords],
  ["ranked", "Ranked", "Tritt im Team um deinen Rang an.", Trophy],
] as const;
const difficulty = [
  ["all", "Alle Schwierigkeitsstufen"],
  ["easy", "Einfach"],
  ["normal", "Normal"],
  ["hard", "Schwierig"],
] as const;
const botLevels = [
  ["ROOKIE", "Einfach"],
  ["CASUAL", "Normal"],
  ["EXPERT", "Schwierig"],
] as const;
const counts = [5, 10, 20] as const;
const botCounts = [1, 2, 3] as const;

function savedOptions(account: string, mode: string) {
  try {
    const value: Record<string, unknown> = JSON.parse(
      localStorage.getItem("mindclash.core." + account + "." + mode) ?? "{}",
    );
    return {
      count: counts.find((item) => item === value.count) ?? 10,
      level: difficulty.find(([id]) => id === value.level)?.[0] ?? "normal",
      topic: typeof value.topic === "string" ? value.topic : "",
      bots: botCounts.find((item) => item === value.bots) ?? 1,
      opponent:
        botLevels.find(([id]) => id === value.opponent)?.[0] ?? "CASUAL",
    };
  } catch {
    return {
      count: 10,
      level: "normal",
      topic: "",
      bots: 1,
      opponent: "CASUAL",
    } as const;
  }
}

export function CoreModeCards({
  selected,
}: {
  selected?: (typeof modes)[number][0];
}) {
  const { label } = useI18n();
  const features = useCoreFeatures();
  return (
    <div className="core-modes">
      {modes
        .filter(([id]) =>
          id === "training" ? features.training : features.online,
        )
        .map(([id, title, description, Icon]) => (
          <Link
            className="mode-card"
            data-mode={
              {
                pyramid: "casual",
                training: "bots",
                unranked: "private",
                ranked: "duel",
              }[id]
            }
            key={id}
            to={"/play?modus=" + id}
            aria-current={
              selected === id ? "true" : undefined
            }
          >
            <span className="mode-art" aria-hidden="true">
              <span className="mode-icon">
                <Icon size={26} />
              </span>
            </span>
            <span className="mode-copy">
              <h2>{label(title)}</h2>
              <span>{label(description)}</span>
            </span>
            <ArrowUpRight className="mode-arrow" size={17} aria-hidden="true" />
          </Link>
        ))}
    </div>
  );
}

function LocalPlay({
  account,
  requestedTopic,
}: {
  account: string;
  requestedTopic: string | null;
}) {
  const { t, label } = useI18n();
  const navigate = useNavigate();
  const worlds = useCoreWorlds();
  const [selection, setSelection] = useState(() => {
    const last = savedOptions(account, "training");
    if (requestedTopic)
      return { ...last, topic: requestedTopic, count: 5 as const, level: "all" as const };
    return { ...last, topic: requestedTopic ?? last.topic };
  });
  const [available, setAvailable] = useState<{
    key: string;
    value: TrainingAvailability;
  }>();
  const [checkError, setCheckError] = useState<{
    key: string;
    message: string;
  }>();
  const [attempt, retry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const pending = useRef<{ key: string; id: string } | undefined>(undefined);
  const running = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => running.current?.abort(), []);
  useEffect(() => {
    try {
      localStorage.setItem(
        "mindclash.core." + account + ".training",
        JSON.stringify(selection),
      );
    } catch {
      /* Preference stays available for the current visit. */
    }
  }, [account, selection]);
  const topics = flattenWorlds(worlds.nodes ?? []);
  const topic = topics.find(({ id }) => id === selection.topic);
  const questions = useQuestionLanguage(
    account, "training", topic && topicLanguages(topic),
  );
  const { language } = questions;
  const [format, setFormat] = useState<"bots" | keyof typeof soloPresets>("bots");
  const bots = format === "bots" ? selection.bots : 0;
  const count = format === "sprint" ? soloPresets.sprint.questionCount : selection.count;
  const formats = {
    bots: "15 Sekunden pro Frage · Standard-Punkte",
    sprint: "Blitz · 5 Fragen, je 5 Sekunden",
    relaxed: "Entspannt · 2 Minuten, nur richtige Antworten zählen",
  } as const;
  const selectionKey = JSON.stringify([
    language,
    format,
    count,
    selection.level,
    topic?.id,
    topic?.parentId,
    bots,
    selection.opponent,
  ]);
  const poolKey = JSON.stringify([
    language,
    selection.level,
    topic?.id,
    topic?.parentId,
  ]);
  const config = trainingConfigSchema.parse({
    autoStart: true,
    questionCount: count,
    ...(format === "bots" ? {trainingMode: bots === 1 ? "BOT_DUEL" : "BOT_ARENA", answerMs: 15_000} : soloPresets[format]),
    language,
    difficulties: coreTrainingDifficulties[selection.level],
    rootIds: topic && !topic.parentId ? [topic.id] : [],
    categoryIds: topic?.parentId ? [topic.id] : [],
    bots: Array.from({ length: bots }, () => ({
      personality: null,
      difficulty: selection.opponent,
    })),
  });
  const configRef = useRef(config);
  configRef.current = config;
  const ready = !questions.checking && (!selection.topic || !!topic);
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void trainingApi
        .available(account, configRef.current, controller.signal)
        .then(
          (value) => {
            if (!controller.signal.aborted) {
              setAvailable({ key: poolKey, value });
              setCheckError(undefined);
            }
          },
          (error: unknown) => {
            if (!controller.signal.aborted)
              setCheckError({ key: poolKey, message: errorLabel(error) });
          },
        );
    }, 160);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [account, attempt, ready, poolKey]);
  const checked = available?.key === poolKey ? available.value : undefined;
  const canStart =
    ready &&
    (checked?.available ?? 0) >= count &&
    checkError?.key !== poolKey;
  async function launch() {
    if (!canStart || running.current) return;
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
    <Card className="core-panel core-setup">
      <div className="core-setup-head">
        <h2>{t("Training")}</h2>
        <p>
          <Timer size={16} aria-hidden="true" />{" "}
          {t(formats[format])}
        </p>
      </div>
      <fieldset className="core-form" disabled={busy}>
        <label>
          {t("Trainingsvariante")}
          <select value={format} onChange={event => {
            const value = event.target.value;
            if (value === "bots" || value === "sprint" || value === "relaxed") setFormat(value);
          }}>
            <option value="bots">{t("Training mit Bots")}</option>
            <option value="sprint">{t("Solo · Blitz")}</option>
            <option value="relaxed">{t("Solo · Entspannt")}</option>
          </select>
        </label>
        <QuestionLanguageField selection={questions} />
        <label>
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
              <option key={item} disabled={!!checked && checked.available < item}>{item}</option>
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
        <label>
          {t("Thema")}
          <select
            value={topic?.id ?? ""}
            onChange={(event) =>
              setSelection({ ...selection, topic: event.target.value, count: 5, level: "all" })
            }
          >
            <option value="">{t("Alle Wissenswelten")}</option>
            {topics.map((item) => (
              <option key={item.id} value={item.id} disabled={topicLanguages(item)?.length === 0}>
                {item.parentId ? "↳ " : ""}
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {format === "bots" && <>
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
        </>}
      </fieldset>
      {worlds.failed && (
        <p role="alert">
          {t("Die Wissenswelten konnten nicht geladen werden.")}{" "}
          <Button variant="outline" onClick={worlds.reload}>
            {t("Erneut laden")}
          </Button>
        </p>
      )}
      {selection.topic && worlds.nodes && !topic ? (
        <p role="alert">{t("Diese Seite ist nicht verfügbar.")}</p>
      ) : checkError?.key === poolKey ? (
        <p role="alert">
          {label(checkError.message)}{" "}
          <Button
            variant="outline"
            onClick={() => {
              setCheckError(undefined);
              retry((value) => value + 1);
            }}
          >
            {t("Erneut laden")}
          </Button>
        </p>
      ) : (
        <p role="status">
          {checked
            ? t("{count} Fragen für diese Auswahl verfügbar.", {
                count: checked.available,
              })
            : t("Fragenbestand wird geprüft …")}
        </p>
      )}
      {checked && checked.available < count && (
        <Button variant="outline" onClick={() => setSelection({
          ...selection,
          topic: topic && topicLanguages(topic)?.length === 0 ? "" : selection.topic,
          count: 5,
          level: "all",
        })}>
          {topic && topicLanguages(topic)?.length === 0 ? t("Alle Wissenswelten") : t("5 Fragen · Alle Stufen")}
        </Button>
      )}
      {notice && <p role="alert">{label(notice)}</p>}
      <Button disabled={busy || !canStart} onClick={() => void launch()}>
        {busy ? t("Wird geladen …") : t("Spiel starten")}
      </Button>
    </Card>
  );
}

export default function CorePlay() {
  const { t, label } = useI18n();
  const [params] = useSearchParams();
  const features = useCoreFeatures();
  const { state, authenticated, refresh } = useAuth();
  const guestStart = useAuthAction();
  const guest = state.status === "guest" ? state.trainingPlayer : undefined;
  const topic = params.get("welt");
  const mode = playMode(params, state.status === "guest" && features.training);
  const code = params.get("code");
  const format = params.get("format");
  const next = new URLSearchParams();
  if (mode) next.set("modus", mode);
  if (topic) next.set("welt", topic);
  if (topic && params.has("sprache")) next.set("sprache", params.get("sprache") ?? "");
  if (code) next.set("code", code);
  if (format) next.set("format", format);
  const online = mode !== "training";
  const usable = mode && (online ? features.online : features.training);
  const trainingPlayer = state.status === "authenticated" ? state.user : guest;
  const trainingReady = mode === "training" && !!trainingPlayer;
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode && usable) panel.current?.focus();
  }, [mode, usable, trainingReady]);
  return (
    <article className="core-page core-play">
      <header className="play-title">
        <h1>{t("Spielen")}</h1>
      </header>
      <details className="play-guide">
        <summary>{t("So spielst du")}</summary>
        <p>{t("Wähle Training für eine Runde als Gast oder melde dich für ein Duell an.")}</p>
        <ul>
          {modes.map(([id, title, description, Icon]) => (
            <li key={id}>
              <Icon aria-hidden="true" size={18} />
              <span><strong>{t(title)}</strong> · {t(description)}</span>
            </li>
          ))}
        </ul>
        <p>{t("Im Duell zählt deine erste Antwort. Die Auflösung erscheint, sobald alle geantwortet haben oder die Zeit abläuft.")}</p>
      </details>
      <div className="core-play-layout" data-configured={Boolean(usable)}>
        {(features.online || features.training) && <CoreModeCards selected={mode} />}
        {features.checking && <p role="status">{t("Wird geladen …")}</p>}
        {features.failed && (
          <p role="alert">{t("Die Spielmodi konnten nicht geladen werden.")}</p>
        )}
        {!features.checking &&
          !features.failed &&
          !features.training &&
          !features.online && (
            <p role="status">
              {t("Derzeit sind keine Spielmodi freigeschaltet.")}
            </p>
          )}
        {usable && (
          <div className="core-configuration" data-game={mode} tabIndex={-1} ref={panel}>
            {state.status === "initializing" ? (
              <p role="status">{t("Sitzung wird geprüft.")}</p>
            ) : mode === "training" && trainingPlayer ? (
              <LocalPlay
                key={trainingPlayer.id + (topic ?? "")}
                account={trainingPlayer.id}
                requestedTopic={topic}
              />
            ) : state.status !== "authenticated" ? (
              <Card className="core-panel core-setup mode-entry">
                {(mode === "ranked" || mode === "unranked") && <ModeSummary mode={mode} />}
                <h2>
                  {label(modes.find(([id]) => id === mode)?.[1] ?? "Spielen")}
                </h2>
                <p>{label(modes.find(([id]) => id === mode)?.[2] ?? "Spielen")}</p>
                {state.status === "error" ? (
                  <>
                    <p role="alert">{t("Die Sitzung konnte nicht geprüft werden.")}</p>
                    <Button onClick={() => void refresh()}>{t("Erneut prüfen")}</Button>
                  </>
                ) : (
                  <>
                    {online && <p>{t("Melde dich an, um zu spielen.")}</p>}
                    <div className="ds-actions">
                      {mode === "training" && (
                        <Button
                          loading={guestStart.pending}
                          onClick={() =>
                            void guestStart.run(async () => {
                              authenticated(await authApi.guest());
                            })
                          }
                        >
                          {guestStart.pending ? t("Wird geladen …") : t("Als Gast spielen")}
                        </Button>
                      )}
                      <Link
                        className={
                          mode === "training"
                            ? "ds-button ds-button--outline"
                            : "ds-button ds-button--primary"
                        }
                        to={"/login?weiter=" + encodeURIComponent("/play?" + next)}
                      >
                        {t("Anmelden")}
                      </Link>
                    </div>
                  </>
                )}
                {guestStart.error && mode === "training" && <p role="alert">{guestStart.error}</p>}
              </Card>
            ) : mode === "pyramid" ? (
              <PyramidEntry key={state.user.id + (code ?? "")} account={state.user.id} initialCode={code} />
            ) : online ? (
              <OnlinePlay
                key={state.user.id + mode + (code ?? "") + (format ?? "")}
                account={state.user.id}
                mode={mode}
                code={code}
                format={format}
              />
            ) : null}
          </div>
        )}
      </div>
    </article>
  );
}
