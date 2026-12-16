import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { Check, CircleHelp, Clock3, LockKeyhole, Send, X } from "lucide-react";
import type { GameQuestion, GameSnapshot } from "@mindclash/shared/game";
import { Button } from "../components/ui";
import { worldTheme } from "../design-system/themes";
import { MatchClock } from "./MatchClock";
import { difficultyLabels, outcomeLabels } from "./MatchPanels";
import { ScoreBreakdown } from "./MatchScore";
import { remaining, type ClockSample } from "./state";
import type { MatchSession } from "./useMatch";

type RoundView = NonNullable<GameSnapshot["round"]>;
type ChoiceState =
  | "default"
  | "selected"
  | "submitting"
  | "locked"
  | "correct"
  | "incorrect"
  | "closed"
  | "timeout";
type AnswerProps = {
  question: GameQuestion;
  selected: string | null;
  correct: string | null;
  closed: boolean;
  busy: boolean;
  submitted: boolean;
  timedOut: boolean;
  choose: (id: string) => void;
  shortcuts: boolean;
};
function optionState(id: string, view: AnswerProps): ChoiceState {
  if (id === view.correct) return "correct";
  if (view.correct && id === view.selected) return "incorrect";
  if (id === view.selected)
    return view.submitted ? "locked" : view.busy ? "submitting" : "selected";
  if (view.timedOut) return "timeout";
  return view.closed ? "closed" : "default";
}
const symbols: Partial<
  Record<ChoiceState, { icon: typeof Check; label: string }>
> = {
  correct: { icon: Check, label: "Richtige Lösung" },
  incorrect: { icon: X, label: "Deine falsche Antwort" },
  locked: { icon: LockKeyhole, label: "Gespeichert" },
  submitting: { icon: Send, label: "Wird gesendet" },
  selected: { icon: CircleHelp, label: "Ausgewählt" },
};
function SingleChoice(view: AnswerProps) {
  const { t, label } = useI18n();
  useEffect(() => {
    if (view.closed || !view.shortcuts) return;
    const key = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !(event.target instanceof HTMLElement) ||
        event.target.closest(
          "dialog, input, select, textarea, [contenteditable]",
        )
      )
        return;
      if (!/^[1-9]$/.test(event.key)) return;
      const option = view.question.options[Number(event.key) - 1];
      if (!option) return;
      event.preventDefault();
      view.choose(option.id);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [view]);
  return (
    <div
      className="match-answers"
      aria-label={t("Antwortmöglichkeiten")}
      role="group"
    >
      {view.question.options.map((option, index) => {
        const state = optionState(option.id, view);
        const marker = symbols[state];
        return (
          <button
            type="button"
            key={option.id}
            className="match-answer"
            data-state={state}
            aria-disabled={view.closed}
            aria-keyshortcuts={
              view.shortcuts && index < 9 ? String(index + 1) : undefined
            }
            onClick={() => {
              if (!view.closed) view.choose(option.id);
            }}
          >
            <span className="match-answer-key" aria-hidden="true">
              {view.shortcuts && index < 9
                ? index + 1
                : String.fromCharCode(65 + index)}
            </span>
            <span className="match-option-text">{option.text}</span>
            {marker && (
              <span className="match-answer-mark">
                <marker.icon size={18} aria-hidden="true" />
                <span className="match-sr">{label(marker.label)}</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
const renderers = { MULTIPLE_CHOICE: SingleChoice };

export function QuestionScreen({
  round,
  score,
  clock,
  duration,
  session,
  overlay,
  shortcuts,
  sound,
}: {
  round: RoundView;
  score: GameSnapshot["scoring"];
  clock: ClockSample;
  duration: number;
  session: MatchSession;
  overlay: boolean;
  shortcuts: boolean;
  sound: boolean;
}) {
  const { t, label, locale } = useI18n();
  const [expiryTick, setExpiryTick] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const focused = useRef(false);
  const question = round.question;
  const resolution = round.resolution;
  const active = round.phase === "QUESTION_ACTIVE";
  const closed =
    round.deadlineAt !== null &&
    remaining(
      clock,
      round.deadlineAt,
      Math.max(expiryTick, performance.now()),
    ) === 0;
  useEffect(() => {
    if (active && !overlay && !focused.current) {
      focused.current = true;
      title.current?.focus({ preventScroll: true });
      if (title.current && title.current.getBoundingClientRect().top < 0)
        title.current.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [active, overlay]);

  if (!question)
    return (
      <section className="match-stage">
        <h1>{t("Frage wird geladen")}</h1>
        <p role="status">{t("Warte auf die Daten der Game Engine.")}</p>
      </section>
    );
  const Renderer = renderers[question.type];
  if (!Renderer)
    return (
      <section className="match-stage">
        <h1>{t("Fragetyp nicht unterstützt")}</h1>
        <p>
          {t("Diese Frage kann in dieser Oberfläche nicht beantwortet werden.")}
        </p>
      </section>
    );
  const action =
    session.action?.intent.kind === "answer" &&
    session.action.intent.round === round.id
      ? session.action
      : undefined;
  const selected =
    round.myOptionId ??
    (action?.intent.kind === "answer" ? action.intent.body.optionId : null);
  const locked = round.submitted || action?.version !== undefined;
  const pending = !!action?.pending;
  const blocked =
    !active ||
    closed ||
    overlay ||
    locked ||
    pending ||
    !!action?.ambiguous ||
    session.link === "offline" ||
    session.link === "syncing" ||
    !!session.error;
  const Icon = worldTheme(round.category?.rootSlug ?? "").icon;
  const phaseLabel = active
    ? locked
      ? "Antwort gespeichert"
      : closed
        ? "Antwortzeit abgelaufen"
        : "Frage aktiv"
    : "Auflösung";
  const ResolutionIcon =
    resolution?.outcome === "CORRECT"
      ? Check
      : resolution?.outcome === "INCORRECT"
        ? X
        : Clock3;
  return (
    <section
      className="match-stage match-question"
      data-resolution={resolution?.outcome}
    >
      {active && round.deadlineAt && (
        <MatchClock
          key={round.deadlineAt}
          clock={clock}
          deadline={round.deadlineAt}
          duration={duration}
          sound={sound}
          onExpired={() => {
            setExpiryTick(performance.now());
            session.refresh();
          }}
        />
      )}
      {resolution && (
        <div className="match-clock match-clock-result">
          <div className="match-clock-line">
            <span>{t("Antwortzeit")}</span>
            <strong>
              {resolution.responseTimeMs === null ? (
                "–"
              ) : (
                <>
                  {(resolution.responseTimeMs / 1000).toLocaleString(locale, {
                    maximumFractionDigits: 1,
                  })}
                  <small> {t("s")}</small>
                </>
              )}
            </strong>
          </div>
        </div>
      )}
      <div className="match-question-heading">
        <div className="match-question-meta">
          {round.category && (
            <span className="match-world-chip">
              <Icon size={16} aria-hidden="true" /> {round.category.name}
            </span>
          )}
          <span>{label(difficultyLabels[question.difficulty])}</span>
          <span>{label(phaseLabel)}</span>
        </div>
        <h1 ref={title} tabIndex={-1}>
          {question.text}
        </h1>
        {active && !locked && !closed && (
          <p className="match-answer-hint">
            {t("Wähle eine Antwort. Deine Auswahl wird direkt abgegeben.")}
          </p>
        )}
      </div>
      <Renderer
        question={question}
        selected={selected}
        correct={resolution?.correctOptionId ?? null}
        closed={blocked}
        busy={pending}
        submitted={locked}
        timedOut={resolution?.outcome === "TIMEOUT"}
        choose={session.choose}
        shortcuts={shortcuts}
      />
      {active && (
        <div className="match-submission">
          <p role="status">
            {pending
              ? t("Antwort wird gesendet …")
              : locked
                ? t("Antwort gespeichert. Warte auf die Auflösung.")
                : closed
                  ? t("Antwortzeit abgelaufen. Warte auf die Auswertung.")
                  : ""}
          </p>
          {action?.message && (
            <p role="alert">
              {action.ambiguous ? t("Antwortstatus unklar. ") : ""}
              {label(action.message)}
            </p>
          )}
          {action?.ambiguous && (
            <Button
              variant="outline"
              disabled={session.link === "offline"}
              onClick={session.retryAnswer}
            >
              {t("Dieselbe Antwort erneut senden")}
            </Button>
          )}
        </div>
      )}
      {!active && resolution && (
        <section className="match-resolution" aria-label={t("Rundenauflösung")}>
          <div className="match-explanation">
            <h2>
              <ResolutionIcon size={22} aria-hidden="true" />{" "}
              {label(outcomeLabels[resolution.outcome])}
            </h2>
            <p className="match-sr" role="status">
              {label(outcomeLabels[resolution.outcome])}
            </p>
            {resolution.explanation && <p>{resolution.explanation}</p>}
          </div>
          {score?.round?.roundId === round.id && (
            <ScoreBreakdown round={score.round} />
          )}
        </section>
      )}
    </section>
  );
}
