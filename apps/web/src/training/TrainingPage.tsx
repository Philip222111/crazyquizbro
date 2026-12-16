import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import {
  Link,
  useLocation,
  useMatches,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  quickTraining,
  trainingConfigSchema,
  trainingModeCatalog,
  trainingModes,
  trainingTimes,
  type TrainingAvailability,
  type TrainingConfig,
  type TrainingMode,
  type TrainingStatistics,
} from "@mindclash/shared/training";
import type { CategoryNode, Locale } from "@mindclash/shared";
import { getCategoryTree } from "../system-data";
import { useAuth } from "../auth/AuthProvider";
import { usePlayer } from "../profiles/PlayerProvider";
import { PageLayout } from "../app/PageLayout";
import { Button } from "../components/ui";
import { errorLabel, uncertain } from "../match/api";
import { BotPicker } from "./BotPicker";
import { trainingApi } from "./api";
import { SavedTrainingPresets } from "./SavedTrainingPresets";
import { TrainingStats } from "./TrainingStats";
import "./training.css";

const difficultyLabels = {
  EASY: "Einfach",
  MEDIUM: "Mittel",
  HARD: "Schwierig",
  EXPERT: "Experte",
};
const difficulties = Object.keys(
  difficultyLabels,
) as TrainingConfig["difficulties"];
function changeMode(
  config: TrainingConfig,
  trainingMode: TrainingMode,
): TrainingConfig {
  const mode = trainingModeCatalog[trainingMode];
  const bots = config.bots.slice(0, mode.maxBots);
  while (bots.length < mode.minBots)
    bots.push({ personality: null, difficulty: "CASUAL" });
  return {
    ...config,
    trainingMode,
    bots,
    reviewMistakes: bots.length ? false : config.reviewMistakes,
    ...(trainingMode === "SOLO_RELAXED"
      ? { answerMs: 120000, scoringStrategy: "PURE_ACCURACY", revealMs: 10000 }
      : config.trainingMode === "SOLO_RELAXED"
        ? { answerMs: 15000, revealMs: 4000 }
        : {}),
  };
}
function flatten(nodes: CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((node) => [node, ...flatten(node.children)]);
}
function withTopics(
  config: TrainingConfig,
  ids: readonly string[],
  nodes: CategoryNode[],
) {
  const known = new Map(nodes.map((node) => [node.id, node]));
  const chosen = [...new Set(ids)]
    .flatMap((id) => (known.has(id) ? [known.get(id)!] : []))
    .slice(0, 12);
  return {
    ...config,
    rootIds: chosen.filter((node) => !node.parentId).map((node) => node.id),
    categoryIds: chosen.filter((node) => node.parentId).map((node) => node.id),
  };
}

export default function TrainingPage() {
  const { state } = useAuth();
  const { t, label } = useI18n();
  const title = label(
    String(useMatches().at(-1)?.handle ?? "Trainingszentrum"),
  );
  const [params] = useSearchParams();
  const topicId = params.get("welt");
  const { pathname } = useLocation();
  const botLane = pathname.endsWith("/bots");
  return (
    <PageLayout title={title} variant="full">
      {state.status === "authenticated" ? (
        <TrainingCenter
          key={state.user.id + pathname + (topicId ?? "")}
          account={state.user.id}
          botLane={botLane}
          topicId={topicId}
        />
      ) : (
        <section className="training-panel">
          <p>
            {state.status === "initializing"
              ? t("Sitzung wird geprüft.")
              : t(
                  "Melde dich an, um Trainingsmatches und persönliche Ergebnisse zu nutzen.",
                )}
          </p>
          {state.status !== "initializing" && (
            <Link
              className="ds-button ds-button--primary"
              to="/login?weiter=%2Ftraining"
            >
              {t("Anmelden")}
            </Link>
          )}
        </section>
      )}
    </PageLayout>
  );
}

function TrainingCenter({
  account,
  botLane,
  topicId,
}: {
  account: string;
  botLane: boolean;
  topicId: string | null;
}) {
  const navigate = useNavigate();
  const { t, locale, label } = useI18n();
  const { profile } = usePlayer();
  const [config, setConfig] = useState(() =>
    changeMode(
      quickTraining,
      botLane ? "BOT_DUEL" : topicId ? "CATEGORY_TRAINING" : "SOLO_STANDARD",
    ),
  );
  const [catalog, setCatalog] =
    useState<Awaited<ReturnType<typeof trainingApi.catalog>>>();
  const [nodes, setNodes] = useState<CategoryNode[]>([]);
  const [topicsOpen, setTopicsOpen] = useState(!!topicId);
  const [stats, setStats] = useState<TrainingStatistics>();
  const [checked, setAvailability] = useState<{
    language: Locale;
    value: TrainingAvailability;
  }>();
  const availability = checked?.language === locale ? checked.value : undefined;
  const activeLanguage = useRef(locale);
  useLayoutEffect(() => {
    activeLanguage.current = locale;
  }, [locale]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [catalogError, setCatalogError] = useState<string>();
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [retry, setRetry] = useState(false);
  const controller = useRef<AbortController>(undefined);
  const intent = useRef<{
    key: string;
    requestId: string;
    execute: (
      requestId: string,
      signal: AbortSignal,
    ) => Promise<{ matchId: string }>;
  }>(undefined);

  useEffect(() => {
    const scope = new AbortController();
    trainingApi.catalog(account, scope.signal).then(setCatalog, (error) => {
      if (!scope.signal.aborted) setCatalogError(errorLabel(error));
    });
    trainingApi.statistics(account, scope.signal).then(setStats, (error) => {
      if (!scope.signal.aborted && error?.status !== 404)
        setNotice(errorLabel(error));
    });
    getCategoryTree(scope.signal, true, locale).then(
      (tree) => {
        const entries = flatten(tree);
        if (scope.signal.aborted) return;
        setNodes(entries);
        if (topicId)
          setConfig((current) => withTopics(current, [topicId], entries));
      },
      (error) => {
        if (!scope.signal.aborted) setNotice(errorLabel(error));
      },
    );
    return () => {
      scope.abort();
      controller.current?.abort();
    };
  }, [account, topicId, catalogAttempt, locale]);

  function choose(next: TrainingConfig) {
    if (retry) return;
    setConfig(next);
    setAvailability(undefined);
    setNotice(undefined);
  }
  const patch = (change: Partial<TrainingConfig>) =>
    choose({ ...config, ...change });
  function settings(input: TrainingConfig) {
    const parsed = trainingConfigSchema.safeParse({
      ...input,
      language: profile ? locale : undefined,
    });
    if (!parsed.success) {
      setNotice(
        parsed.error.issues[0]?.message ?? "Prüfe die Trainingskonfiguration.",
      );
      return null;
    }
    return parsed.data;
  }
  async function run(
    key: string,
    execute: (
      requestId: string,
      signal: AbortSignal,
    ) => Promise<{ matchId: string }>,
  ) {
    if (controller.current || (intent.current && intent.current.key !== key))
      return;
    const pending = intent.current ?? {
      key,
      requestId: crypto.randomUUID(),
      execute,
    };
    intent.current = pending;
    const scope = new AbortController();
    controller.current = scope;
    setBusy(true);
    setNotice(undefined);
    try {
      const match = await pending.execute(pending.requestId, scope.signal);
      if (!scope.signal.aborted) void navigate("/match/" + match.matchId);
    } catch (error) {
      if (!scope.signal.aborted) {
        setNotice(errorLabel(error));
        const ambiguous = uncertain(error);
        if (!ambiguous) intent.current = undefined;
        setRetry(ambiguous);
      }
    } finally {
      if (controller.current === scope) controller.current = undefined;
      if (!scope.signal.aborted) setBusy(false);
    }
  }
  async function check(candidate: TrainingConfig, start: boolean) {
    if (controller.current) return;
    const parsed = settings(candidate);
    if (!parsed) return;
    const scope = new AbortController();
    controller.current = scope;
    setBusy(true);
    setNotice(undefined);
    let allowed = false;
    try {
      const state = await trainingApi.available(account, parsed, scope.signal);
      if (scope.signal.aborted) return;
      if (activeLanguage.current !== locale) return;
      setAvailability({ language: locale, value: state });
      allowed = state.canStart;
    } catch (error) {
      if (!scope.signal.aborted) setNotice(errorLabel(error));
    } finally {
      if (controller.current === scope) controller.current = undefined;
      if (!scope.signal.aborted) setBusy(false);
    }
    if (start && allowed)
      await run(JSON.stringify(parsed), (id, signal) =>
        trainingApi.start(account, parsed, id, signal),
      );
  }
  const repeat = (id: string) =>
    void run(id, (requestId, signal) =>
      trainingApi.repeat(account, id, requestId, signal),
    );
  function topicChange(id: string) {
    const chosen = [...config.rootIds, ...config.categoryIds];
    choose(
      withTopics(
        config,
        chosen.includes(id)
          ? chosen.filter((item) => item !== id)
          : [...chosen, id],
        nodes,
      ),
    );
  }
  if (!catalog)
    return (
      <section className="training-panel">
        <p role="status">
          {catalogError
            ? t("Das Trainingsangebot ist derzeit nicht verfügbar. {error}", {
                error: label(catalogError),
              })
            : t("Trainingsangebot wird geladen.")}
        </p>
        {catalogError && (
          <Button
            onClick={() => {
              setCatalogError(undefined);
              setCatalogAttempt((attempt) => attempt + 1);
            }}
          >
            {t("Erneut laden")}
          </Button>
        )}
      </section>
    );
  const relaxed = config.trainingMode === "SOLO_RELAXED";
  const locked = busy || retry;
  return (
    <div className="training-hub">
      <section className="training-hero" aria-labelledby="training-quick">
        <div>
          <h2 id="training-quick">{t("Dein nächstes Training")}</h2>
          <p className="training-spec">
            <span>
              {label(trainingModeCatalog[quickTraining.trainingMode].name)}
            </span>
            <span>
              {quickTraining.questionCount} {t("Fragen")}
            </span>
            <span>
              {quickTraining.answerMs / 1000} {t("Sekunden")}
            </span>
          </p>
        </div>
        <div className="training-actions">
          <Button
            disabled={locked}
            onClick={() => void check(quickTraining, true)}
          >
            {t("Schnelltraining starten")}
          </Button>
          <Button
            disabled={locked}
            variant="outline"
            onClick={() => {
              choose(quickTraining);
              document.getElementById("training-config")?.focus();
              void check(quickTraining, false);
            }}
          >
            {t("Schnelltraining konfigurieren")}
          </Button>
        </div>
      </section>
      <div className="training-workbench">
        <section aria-labelledby="training-modes" className="training-panel">
          <h2 id="training-modes">{t("Trainingsmodus")}</h2>
          <div className="training-modes">
            {trainingModes.map((mode) => {
              return (
                <button
                  className="training-mode"
                  disabled={locked}
                  key={mode}
                  type="button"
                  aria-pressed={config.trainingMode === mode}
                  onClick={() => choose(changeMode(config, mode))}
                >
                  <span className="training-selection" aria-hidden="true" />
                  <strong>{label(trainingModeCatalog[mode].name)}</strong>
                  <span>{label(trainingModeCatalog[mode].description)}</span>
                </button>
              );
            })}
          </div>
        </section>
        <div className="training-setup">
          <section className="training-panel" aria-labelledby="training-config">
            <div className="training-section-head">
              <div>
                <h2 id="training-config" tabIndex={-1}>
                  {t("Match konfigurieren")}
                </h2>
                <p>{t("Single Choice · Ungewertet")}</p>
              </div>
              <label className="training-field">
                {t("Vorlage")}
                <select
                  disabled={locked}
                  value=""
                  onChange={(event) => {
                    const preset = catalog.presets[Number(event.target.value)];
                    if (preset) {
                      const next = changeMode(
                        config,
                        preset.config.trainingMode,
                      );
                      choose({
                        ...next,
                        ...preset.config,
                        difficulties:
                          "difficulties" in preset.config
                            ? [...preset.config.difficulties]
                            : next.difficulties,
                        bots:
                          "bots" in preset.config
                            ? [...preset.config.bots]
                            : next.bots,
                      });
                    }
                  }}
                >
                  <option value="">{t("Vorlage auswählen")}</option>
                  {catalog.presets.map((item, i) => (
                    <option value={i} key={item.name}>
                      {label(item.name)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <SavedTrainingPresets
              account={account}
              config={config}
              disabled={locked}
              onLoad={(saved) => {
                choose(saved);
                if (saved.rootIds.length || saved.categoryIds.length)
                  setTopicsOpen(true);
              }}
            />
            <div className="training-form">
              <label className="training-field">
                {t("Fragenanzahl")}
                <select
                  disabled={locked}
                  value={config.questionCount}
                  onChange={(event) =>
                    patch({ questionCount: Number(event.target.value) })
                  }
                >
                  {[...new Set([5, 10, 15, 20, 30, config.questionCount])]
                    .sort((a, b) => a - b)
                    .map((value) => (
                      <option key={value} value={value}>
                        {value} {t("Fragen")}
                      </option>
                    ))}
                </select>
              </label>
              <label className="training-field">
                {t("Antwortzeit")}
                <select
                  disabled={relaxed || locked}
                  value={config.answerMs}
                  onChange={(event) =>
                    patch({ answerMs: Number(event.target.value) })
                  }
                >
                  {trainingTimes
                    .filter((value) =>
                      relaxed ? value === 120000 : value < 120000,
                    )
                    .map((value) => (
                      <option key={value} value={value}>
                        {value / 1000} {t("Sekunden")}
                      </option>
                    ))}
                </select>
              </label>
              <label className="training-field">
                {t("Bewertung")}
                <select
                  disabled={relaxed || locked}
                  value={config.scoringStrategy}
                  onChange={(event) =>
                    patch({
                      scoringStrategy:
                        event.target.value === "PURE_ACCURACY"
                          ? "PURE_ACCURACY"
                          : "STANDARD",
                    })
                  }
                >
                  <option value="STANDARD">
                    {t("Standard · Basis, Tempo und Combo")}
                  </option>
                  <option value="PURE_ACCURACY">
                    {t("Pure Accuracy · Basispunkte")}
                  </option>
                </select>
              </label>
              {config.trainingMode === "BOT_ARENA" && (
                <label className="training-field">
                  {t("Anzahl Computergegner")}
                  <select
                    disabled={locked}
                    value={config.bots.length}
                    onChange={(event) => {
                      const bots = config.bots.slice(
                        0,
                        Number(event.target.value),
                      );
                      if (bots.length < Number(event.target.value))
                        bots.push({ personality: null, difficulty: "CASUAL" });
                      patch({ bots });
                    }}
                  >
                    <option value={2}>{t("2 Bots")}</option>
                    <option value={3}>{t("3 Bots")}</option>
                  </select>
                </label>
              )}
            </div>
            <fieldset className="training-choices" disabled={locked}>
              <legend>{t("Frageschwierigkeit")}</legend>
              {difficulties.map((item) => (
                <label key={item}>
                  <input
                    type="checkbox"
                    checked={config.difficulties.includes(item)}
                    onChange={() =>
                      patch({
                        difficulties: config.difficulties.includes(item)
                          ? config.difficulties.filter(
                              (level) => level !== item,
                            )
                          : [...config.difficulties, item],
                      })
                    }
                  />
                  {label(difficultyLabels[item])}
                </label>
              ))}
              <label>
                <input
                  type="checkbox"
                  checked={config.ascending}
                  onChange={(event) =>
                    patch({ ascending: event.target.checked })
                  }
                />{" "}
                {t("Aufsteigend")}
              </label>
              {!config.bots.length && (
                <label>
                  <input
                    type="checkbox"
                    checked={config.reviewMistakes}
                    onChange={(event) =>
                      patch({ reviewMistakes: event.target.checked })
                    }
                  />{" "}
                  {t("Früher falsch beantwortete Fragen")}
                </label>
              )}
            </fieldset>
            <Button
              variant="outline"
              aria-expanded={topicsOpen}
              disabled={locked}
              onClick={() => setTopicsOpen(!topicsOpen)}
            >
              {config.rootIds.length + config.categoryIds.length
                ? t("Wissenswelten") +
                  " · " +
                  (config.rootIds.length + config.categoryIds.length)
                : t("Alle Wissenswelten")}
            </Button>
            {topicsOpen && (
              <div className="training-topics">
                <div className="training-actions">
                  <Button
                    disabled={locked}
                    variant="ghost"
                    onClick={() => patch({ rootIds: [], categoryIds: [] })}
                  >
                    {t("Alle Wissenswelten")}
                  </Button>
                  {Boolean(profile?.knowledge.favorites.length) && (
                    <Button
                      disabled={locked}
                      variant="ghost"
                      onClick={() =>
                        choose(
                          withTopics(
                            config,
                            profile!.knowledge.favorites,
                            nodes,
                          ),
                        )
                      }
                    >
                      {t("Favoriten übernehmen")}
                    </Button>
                  )}
                  {Boolean(profile?.knowledge.loadout.length) && (
                    <Button
                      disabled={locked}
                      variant="ghost"
                      onClick={() =>
                        choose(
                          withTopics(config, profile!.knowledge.loadout, nodes),
                        )
                      }
                    >
                      {t("Themen-Loadout übernehmen")}
                    </Button>
                  )}
                </div>
                <fieldset className="training-topic-options" disabled={locked}>
                  <legend>{t("Bis zu zwölf aktive Themen")}</legend>
                  {nodes.map((node) => (
                    <label data-child={!!node.parentId} key={node.id}>
                      <input
                        type="checkbox"
                        checked={
                          config.rootIds.includes(node.id) ||
                          config.categoryIds.includes(node.id)
                        }
                        onChange={() => topicChange(node.id)}
                      />
                      {node.name}
                    </label>
                  ))}
                </fieldset>
              </div>
            )}
          </section>
          {!!config.bots.length && (
            <BotPicker
              bots={catalog.bots}
              choices={config.bots}
              update={(bots) => patch({ bots })}
            />
          )}
          <section
            className="training-panel training-actions"
            aria-label={t("Training starten")}
          >
            <Button disabled={locked} onClick={() => void check(config, true)}>
              {t("Training starten")}
            </Button>
            <Button
              variant="outline"
              disabled={locked}
              onClick={() => void check(config, false)}
            >
              {t("Fragenbestand prüfen")}
            </Button>
            {stats?.lastConfig && (
              <Button
                variant="ghost"
                disabled={locked}
                onClick={() => choose(stats.lastConfig!)}
              >
                {t("Letzte Konfiguration laden")}
              </Button>
            )}
            {availability && (
              <p role="status">
                {availability.canStart
                  ? t("{count} geeignete Fragen gefunden.", {
                      count: availability.available,
                    })
                  : t(
                      "Zu wenige freigegebene Fragen. Maximal {count} Fragen mit dieser Konfiguration.",
                      { count: availability.maximum },
                    )}
              </p>
            )}
            {availability &&
              !availability.canStart &&
              availability.maximum > 0 && (
                <Button
                  variant="outline"
                  disabled={locked}
                  onClick={() => patch({ questionCount: availability.maximum })}
                >
                  {availability.maximum} {t("verfügbare Fragen übernehmen")}
                </Button>
              )}
            {notice && <p role="alert">{label(notice)}</p>}
            {retry && intent.current && (
              <Button
                disabled={busy}
                variant="outline"
                onClick={() =>
                  void run(intent.current!.key, intent.current!.execute)
                }
              >
                {t("Dieselbe Anfrage wiederholen")}
              </Button>
            )}
          </section>
        </div>
      </div>
      <TrainingStats stats={stats} repeat={repeat} busy={locked} />
    </div>
  );
}
