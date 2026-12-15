import { useEffect, useState, useRef } from "react";
import { Brain, Lightbulb, Check, X } from "lucide-react";
import type { DailyPuzzle, DailyReveal } from "@mindclash/shared/game";
import { useI18n } from "../i18n/LanguageProvider";
import { coreApi } from "./core-api";

const prompts = {
  collect:
    "Nova findet auf jedem von {a} Planeten {b} Kristalle. Wie viele sind es insgesamt?",
  share:
    "{a} Kristalle werden gleichmässig auf {b} Schiffe verteilt. Wie viele pro Schiff?",
  laps: "Nova braucht {a} Minuten pro Runde. Wie lange dauern {b} Runden mit einer Pause von 5 Minuten?",
} as const;
const tips = [
  "Im Duell zählt neben Tempo auch Genauigkeit.",
  "Wähle in den Wissenswelten ein Thema zum Üben.",
  "In der Pyramide kannst du nach einer richtigen Antwort aussteigen.",
] as const;

function Puzzle({ account }: { account: string }) {
  const { t } = useI18n();
  const [attempt, retry] = useState(0);
  const [question, setQuestion] = useState<DailyPuzzle>();
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<
    DailyReveal & { choice: number; right: boolean }
  >();
  const controller = useRef<AbortController | null>(null);
  const storageKey = "mindclash.daily." + account;
  useEffect(() => {
    const current = new AbortController();
    controller.current = current;
    async function load() {
      try {
        const next = await coreApi.daily(current.signal);
        if (current.signal.aborted) return;
        let saved: string | null = null;
        try {
          saved = sessionStorage.getItem(storageKey);
        } catch {
          /* storage optional */
        }
        if (
          saved?.startsWith(next.day + "/") &&
          /^[0-3]$/.test(saved.split("/")[1] ?? "")
        ) {
          const choice = Number(saved.split("/")[1]);
          const reveal = await coreApi.solve(next.day, choice, current.signal);
          if (current.signal.aborted) return;
          setResult({ ...reveal, choice });
        } else setResult(undefined);
        setQuestion(next);
      } catch {
        if (!current.signal.aborted) setError(true);
      }
    }
    void load();
    const midnight = setTimeout(
      () => {
        setResult(undefined);
        setQuestion(undefined);
        setError(false);
        setPending(false);
        retry((n) => n + 1);
      },
      86400000 - (Date.now() % 86400000) + 2000,
    );
    return () => {
      current.abort();
      clearTimeout(midnight);
    };
  }, [storageKey, attempt]);
  async function choose(choice: number) {
    const signal = controller.current?.signal;
    if (!question || result || !signal || pending) return;
    setPending(true);
    try {
      const answer = await coreApi.solve(question.day, choice, signal);
      if (signal.aborted) return;
      setResult({ ...answer, choice });
      try {
        sessionStorage.setItem(storageKey, question.day + "/" + choice);
      } catch {
        /* storage optional */
      }
    } catch {
      if (!signal.aborted) setError(true);
    } finally {
      if (!signal.aborted) setPending(false);
    }
  }
  return (
    <section className="lounge-panel daily-card">
      <h2>
        <Brain aria-hidden />
        {t("Tagesrätsel")}
      </h2>
      {error ? (
        <button
          type="button"
          onClick={() => {
            setError(false);
            setQuestion(undefined);
            retry((i) => i + 1);
          }}
        >
          {t("Erneut laden")}
        </button>
      ) : !question ? (
        <p role="status">{t("Wird geladen …")}</p>
      ) : (
        <>
          <p>{t(prompts[question.kind], { a: question.a, b: question.b })}</p>
          <div className="daily-grid">
            {question.options.map((option, i) => (
              <button
                type="button"
                key={i}
                aria-disabled={pending || !!result}
                onClick={() => void choose(i)}
                data-tone={
                  !result
                    ? undefined
                    : result.correct === i
                      ? "win"
                      : result.choice === i
                        ? "miss"
                        : undefined
                }
              >
                {result?.correct === i ? (
                  <Check size={17} aria-label={t("Richtig")} />
                ) : result?.choice === i ? (
                  <X size={17} aria-label={t("Falsch")} />
                ) : null}
                {option}
              </button>
            ))}
          </div>
          {result && (
            <div className="daily-reason" role="status">
              <b>
                {t(result.right ? "Richtig" : "Falsch")} · {result.equation}
              </b>
              <small>{t("Neues Rätsel morgen")}</small>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function Daily({ account }: { account: string }) {
  const { t } = useI18n();
  const [tip, select] = useState(0);
  return (
    <div className="flight-side">
      <Puzzle account={account} key={account} />
      <section className="lounge-panel tip-card">
        <h2>
          <Lightbulb aria-hidden />
          {t("Spieltipp")}
        </h2>
        <p aria-live="polite">{t(tips[tip]!)}</p>
        <div>
          {tips.map((msg, i) => (
            <button
              key={msg}
              type="button"
              aria-label={t("Tipp") + " " + (i + 1)}
              aria-pressed={tip === i}
              onClick={() => select(i)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
