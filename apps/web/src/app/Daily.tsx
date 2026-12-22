import { useEffect, useState, useRef } from "react";
import { Brain, Check, Clock, X } from "lucide-react";
import { GameTip } from "./GameTip";
import type { DailyPuzzle, DailyReveal } from "@mindclash/shared/game";
import { useI18n } from "../i18n/LanguageProvider";
import { coreApi } from "./core-api";

const dayMs = 86_400_000;
function NextPuzzle({ day }: { day: number }) {
  const { t, locale } = useI18n();
  const next = new Date((day + 1) * dayMs);
  const time = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(next);
  return (
    <div className="daily-next">
      <small>
        <Clock size={16} aria-hidden />
        <time dateTime={next.toISOString()}>
          {t("Nächstes Rätsel · {time}", { time })}
        </time>
      </small>
      <small>{t("Übung · Antwort nur in diesem Tab")}</small>
    </div>
  );
}

const prompts = {
  collect:
    "Nova findet auf jedem von {a} Planeten {b} Kristalle. Wie viele sind es insgesamt?",
  share:
    "{a} Kristalle werden gleichmässig auf {b} Schiffe verteilt. Wie viele pro Schiff?",
  laps: "Nova braucht {a} Minuten pro Runde. Wie lange dauern {b} Runden mit einer Pause von 5 Minuten?",
  calendar: "Wie viele Monate sind {a} Kalenderjahre und {b} Monate?",
  queue:
    "Vor Nova warten {a} Personen, hinter ihr {b}. Wie viele Personen stehen insgesamt an?",
  triangle:
    "Zwei Winkel eines ebenen Dreiecks messen {a}° und {b}°. Wie gross ist der dritte Winkel in Grad?",
  doubling:
    "Ein Kristall verdoppelt sein Volumen alle {b} Stunden. Nach {a} Stunden ist der Tank voll. Nach wie vielen Stunden war er halb voll?",
} as const;

const reasons = {
  collect: "Auf jedem Planeten sind gleich viele Kristalle.",
  share: "Teile die Gesamtzahl durch die Anzahl der Schiffe.",
  laps: "Addiere die Pause einmal zur gesamten Flugzeit.",
  calendar: "Ein Kalenderjahr hat zwölf Monate.",
  queue: "Zähle Nova selbst mit.",
  triangle: "Die drei Innenwinkel ergeben zusammen 180°.",
  doubling: "Eine Verdopplung vor dem vollen Tank war er halb voll.",
} as const;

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
        if (
          !Object.hasOwn(prompts, next.kind) ||
          !Number.isSafeInteger(next.day) ||
          !Array.isArray(next.options) ||
          next.options.length !== 4
        ) {
          setError(true);
          return;
        }
        let saved: string | null = null;
        try {
          saved = sessionStorage.getItem(storageKey);
        } catch {
          /* storage optional */
        }
        if (
          saved?.startsWith(next.day + "/") &&
          /^[0-3]$/.test(saved.slice(saved.indexOf("/") + 1))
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
    const rollover = (Math.floor(Date.now() / dayMs) + 1) * dayMs;
    function refresh() {
      if (current.signal.aborted) return;
      current.abort();
      setResult(undefined);
      setQuestion(undefined);
      setError(false);
      setPending(false);
      retry((n) => n + 1);
    }
    function resume() {
      if (!document.hidden && Date.now() >= rollover) refresh();
    }
    const midnight = setTimeout(refresh, Math.max(0, rollover - Date.now()));
    document.addEventListener("visibilitychange", resume);
    return () => {
      current.abort();
      clearTimeout(midnight);
      document.removeEventListener("visibilitychange", resume);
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
          <p data-puzzle={question.kind}>
            {t(prompts[question.kind], { a: question.a, b: question.b })}
          </p>
          <div className="daily-grid">
            {question.options.map((option, i) => (
              <button
                type="button"
                className="ds-button ds-button--outline"
                key={i}
                data-sound="select"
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
          <div className="daily-feedback">
            <div role="status">
              {result && (
                <div className="daily-reason">
                  <b>
                    {t(result.right ? "Richtig" : "Falsch")} · {result.equation}
                  </b>
                  <span>{t(reasons[question.kind])}</span>
                </div>
              )}
            </div>
            <NextPuzzle day={question.day} />
          </div>
        </>
      )}
    </section>
  );
}

export function Daily({ account }: { account: string }) {
  return (
    <div className="flight-side">
      <Puzzle account={account} key={account} />
      <GameTip />
    </div>
  );
}
