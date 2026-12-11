import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Swords,
  Timer,
  Trophy,
  UserRound,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  trainingConfigSchema,
  type TrainingAvailability,
} from "@mindclash/shared/training";
import { useAuth } from "../auth/AuthProvider";
import { Button, Card } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, uncertain } from "../match/api";
import { trainingApi } from "../training/api";
import { useCoreWorlds, flattenWorlds } from "./CoreWorlds";
import { useCoreFeatures } from "./CoreFeatures";
import { OnlinePlay } from "./OnlinePlay";
import "../dashboard/dashboard.css";
import "../dashboard/modes.css";
import "./core.css";

const modes = [
  ["solo", "Solo", "Spiele ein Quiz für dich allein.", UserRound],
  ["training", "Training", "Trainiere gegen bis zu drei Bots.", Bot],
  [
    "unranked",
    "Unranked",
    "Spiele ohne Wertung mit zwei bis vier Personen.",
    Swords,
  ],
  ["ranked", "Ranked", "Spiele ein gewertetes Duell um deinen Rang.", Trophy],
] as const;
const difficulty = [
  ["easy", "Einfach", ["EASY"]],
  ["normal", "Normal", ["EASY", "MEDIUM"]],
  ["hard", "Schwierig", ["HARD", "EXPERT"]],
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

export function CoreModeCards({ home = false }: { home?: boolean }) {
  const { label } = useI18n();
  const [params] = useSearchParams();
  const features = useCoreFeatures();
  return (
    <div className="core-modes">
      {modes
        .filter(([id]) =>
          id === "solo" || id === "training"
            ? features.training
            : features.online,
        )
        .map(([id, title, description, Icon]) => (
          <Link
            className="mode-card"
            data-mode={
              {
                solo: "casual",
                training: "bots",
                unranked: "private",
                ranked: "duel",
              }[id]
            }
            key={id}
            to={"/play?modus=" + id}
            aria-current={
              !home && params.get("modus") === id ? "true" : undefined
            }
          >
            <span className="mode-art" aria-hidden="true">
              <span className="mode-icon">
                <Icon size={26} />
              </span>
            </span>
            <span className="mode-copy">
              {home ? <h3>{label(title)}</h3> : <h2>{label(title)}</h2>}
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
  mode,
  requestedTopic,
}: {
  account: string;
  mode: "solo" | "training";
  requestedTopic: string | null;
}) {
  const { t, label, locale } = useI18n();
  const navigate = useNavigate();
  const worlds = useCoreWorlds();
  const [selection, setSelection] = useState(() => {
    const last = savedOptions(account, mode);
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
        "mindclash.core." + account + "." + mode,
        JSON.stringify(selection),
      );
    } catch {
      /* Preference stays available for the current visit. */
    }
  }, [account, mode, selection]);
  const topics = flattenWorlds(worlds.nodes ?? []);
  const topic = topics.find(({ id }) => id === selection.topic);
  const bots = mode === "solo" ? 0 : selection.bots;
  const selectionKey = JSON.stringify([
    locale,
    selection.count,
    selection.level,
    topic?.id,
    topic?.parentId,
    bots,
    selection.opponent,
    mode,
  ]);
  const poolKey = JSON.stringify([
    locale,
    selection.level,
    topic?.id,
    topic?.parentId,
  ]);
  const config = trainingConfigSchema.parse({
    autoStart: true,
    trainingMode: !bots
      ? "SOLO_STANDARD"
      : bots === 1
        ? "BOT_DUEL"
        : "BOT_ARENA",
    answerMs: 15_000,
    questionCount: selection.count,
    language: locale,
    difficulties: difficulty.find(([id]) => id === selection.level)?.[2],
    rootIds: topic && !topic.parentId ? [topic.id] : [],
    categoryIds: topic?.parentId ? [topic.id] : [],
    bots: Array.from({ length: bots }, () => ({
      personality: null,
      difficulty: selection.opponent,
    })),
  });
  const configRef = useRef(config);
  configRef.current = config;
  const ready = !selection.topic || !!worlds.nodes;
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
    (checked?.available ?? 0) >= selection.count &&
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
        <h2>{mode === "solo" ? t("Solo") : t("Training")}</h2>
        <p>
          <Timer size={16} aria-hidden="true" />{" "}
          {t("15 Sekunden pro Frage · Standard-Punkte")}
        </p>
      </div>
      <fieldset className="core-form" disabled={busy}>
        <label>
          {t("Fragenanzahl")}
          <select
            value={selection.count}
            onChange={(event) => {
              const count = counts.find(
                (item) => String(item) === event.target.value,
              );
              if (count) setSelection({ ...selection, count });
            }}
          >
            {counts.map((item) => (
              <option key={item}>{item}</option>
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
              setSelection({ ...selection, topic: event.target.value })
            }
          >
            <option value="">{t("Alle Wissenswelten")}</option>
            {topics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.parentId ? "↳ " : ""}
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {mode === "training" && (
          <>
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
          </>
        )}
      </fieldset>
      {worlds.failed && (
        <p role="alert">
          {t("Die Wissenswelten konnten nicht geladen werden.")}{" "}
          <Button variant="outline" onClick={worlds.reload}>
            {t("Erneut laden")}
          </Button>
        </p>
      )}
      {checkError?.key === poolKey ? (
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
  const { state } = useAuth();
  const mode = modes.find(([id]) => id === params.get("modus"))?.[0];
  const topic = params.get("welt");
  const code = params.get("code");
  const next = new URLSearchParams();
  if (mode) next.set("modus", mode);
  if (topic) next.set("welt", topic);
  if (code) next.set("code", code);
  const online = mode === "unranked" || mode === "ranked";
  const usable = mode && (online ? features.online : features.training);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode && usable) panel.current?.focus();
  }, [mode, usable]);
  return (
    <article className="core-page core-play">
      <header className="dash-hero core-play-hero">
        <h1>{t("Spielen")}</h1>
      </header>
      <div className="core-play-layout" data-configured={Boolean(usable)}>
        {(features.online || features.training) && <CoreModeCards />}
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
          <div className="core-configuration" tabIndex={-1} ref={panel}>
            {state.status === "initializing" ? (
              <p role="status">{t("Sitzung wird geprüft.")}</p>
            ) : state.status !== "authenticated" ? (
              <Card className="core-panel core-setup">
                <h2>
                  {label(modes.find(([id]) => id === mode)?.[1] ?? "Spielen")}
                </h2>
                <p>{t("Melde dich an, um zu spielen.")}</p>
                <Link
                  className="ds-button ds-button--primary"
                  to={"/login?weiter=" + encodeURIComponent("/play?" + next)}
                >
                  {t("Anmelden")}
                </Link>
              </Card>
            ) : online ? (
              <OnlinePlay
                key={state.user.id + mode + (code ?? "")}
                account={state.user.id}
                mode={mode}
                code={code}
              />
            ) : (
              <LocalPlay
                key={state.user.id + mode + (topic ?? "")}
                account={state.user.id}
                mode={mode}
                requestedTopic={topic}
              />
            )}
          </div>
        )}
      </div>
    </article>
  );
}
