import { compactAnswers } from "./answerLayout";
import { briefExplanation } from "./briefExplanation";
import { PuzzleText } from "../components/PuzzleText";
import { categoryName } from "../i18n/categories";
import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  MousePointerClick,
  CircleHelp,
  Clock3,
  LockKeyhole,
  Send,
  X,
} from "lucide-react";
import type {
  GameQuestion,
  GameSnapshot,
  Outfit,
} from "@mindclash/shared/game";
import { PilotReaction } from "./PilotReaction";
import { Button } from "../components/ui";
import { worldTheme } from "../design-system/themes";
import { MatchClock } from "./MatchClock";
import { difficultyLabels, outcomeLabels } from "../i18n/questionLabels";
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
      data-compact={compactAnswers(view.question.options)}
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
            data-sound="off"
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
            <span className="match-option-text">
              <PuzzleText text={option.text} />
            </span>
            {marker && (
              <span className="match-answer-mark">
                <marker.icon size={18} aria-hidden="true" />
                <span className="match-sr">{label(marker.label)}</span>
                {(state === "correct" || state === "incorrect") &&
                  option.text.length <= 12 && (
                    <small aria-hidden>
                      {t(state === "correct" ? "Richtig" : "Falsch")}
                    </small>
                  )}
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
  progress,
  outfit,
  score,
  clock,
  duration,
  session,
  overlay,
  shortcuts,
  sound,
  online,
}: {
  progress: React.ReactNode;
  round: RoundView;
  outfit?: Outfit;
  score: GameSnapshot["scoring"];
  clock: ClockSample;
  duration: number;
  session: MatchSession;
  overlay: boolean;
  shortcuts: boolean;
  sound: boolean;
  online: boolean;
}) {
  const { t, label, locale } = useI18n();
  const [expiryTick, setExpiryTick] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const focused = useRef(false);
  const question = round.question;
  const resolution =
    round.phase === "RESOLVED" || round.phase === "COMPLETED"
      ? round.resolution
      : null;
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
      const stage = title.current?.closest(".match-question");
      const answers = stage?.querySelector(".match-answers");
      if (stage && answers) {
        const top = stage.getBoundingClientRect().top - 8;
        const overflow =
          answers.getBoundingClientRect().bottom + 8 - innerHeight;
        if (top < 0 || overflow > 0)
          window.scrollBy({
            top: Math.min(top, Math.max(0, overflow)),
            behavior: "instant",
          });
      }
    }
  }, [active, overlay]);

  if (!question)
    return (
      <section className="match-stage">
        {progress}
        <h1>{t("Frage wird geladen")}</h1>
        <p role="status">{t("Warte auf die Daten der Game Engine.")}</p>
      </section>
    );
  const Renderer = renderers[question.type];
  if (!Renderer)
    return (
      <section className="match-stage">
        {progress}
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
  const solution =
    resolution &&
    question.options.find((option) => option.id === resolution.correctOptionId);

  return (
    <section
      className="match-stage match-question"
      data-resolution={resolution?.outcome}
    >
      <div className="duel-question-head">
        {progress || <span />}
        <div className="match-question-meta">
          {round.category && (
            <span className="match-world-chip">
              <Icon size={16} aria-hidden="true" />{" "}
              {categoryName(
                round.category.slug ?? "",
                locale,
                round.category.name,
              )}
            </span>
          )}
          <span>{label(difficultyLabels[question.difficulty])}</span>
          <span className="match-sr">{label(phaseLabel)}</span>
        </div>
        {active && !locked && round.deadlineAt && (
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
        {active && locked && (
          <div className="round-seal" aria-hidden="true">
            <PilotReaction mood="locked" outfit={outfit} />
          </div>
        )}
        {!active && resolution && (
          <strong className="duel-phase">
            <ResolutionIcon size={22} aria-hidden />{" "}
            {label(
              resolution.outcome === "CORRECT"
                ? phaseLabel
                : outcomeLabels[resolution.outcome],
            )}
          </strong>
        )}
      </div>
      <div className="match-question-heading">
        <h1 ref={title} tabIndex={-1}>
          <PuzzleText text={question.text} />
        </h1>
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
      {active && !locked && !closed && !pending && !action?.message && (
        <p className="match-answer-hint">
          <MousePointerClick size={20} aria-hidden />
          {t("Wähle eine Antwort. Deine Auswahl wird direkt abgegeben.")}
        </p>
      )}
      {active && (
        <div className="match-submission">
          <p role="status">
            {pending
              ? t("Antwort wird gesendet …")
              : action?.ambiguous
                ? t("Gesendet. Die Bestätigung steht noch aus.")
                : locked
                  ? t("Antwort gespeichert. Warte auf die Auflösung.")
                  : closed
                    ? t("Antwortzeit abgelaufen. Warte auf die Auswertung.")
                    : ""}
          </p>
          {locked && !pending && online && (
            <p className="match-wait">
              {t(
                "Sobald alle geantwortet haben oder die Zeit abläuft, siehst du die Lösung.",
              )}
            </p>
          )}
          {action?.message && (
            <p role="alert">
              {action.ambiguous ? t("Antwortstatus unklar. ") : ""}
              {label(action.message)}
            </p>
          )}
          {action?.ambiguous && !closed && (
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
      {!active && resolution && solution && (
        <section
          className="answer-reveal match-resolution"
          aria-label={t("Rundenauflösung")}
        >
          <div className="match-explanation" role="status" aria-atomic="true">
            <header>
              <h2>
                <ResolutionIcon size={20} aria-hidden="true" />
                {label(outcomeLabels[resolution.outcome])}
              </h2>
              <strong>
                {resolution.outcome !== "CORRECT" && (
                  <span>{t("Richtige Antwort")} </span>
                )}
                <bdi>
                  <PuzzleText text={solution.text} />
                </bdi>
              </strong>
            </header>
            <p lang={resolution.language ?? locale}>
              <PuzzleText
                text={briefExplanation(
                  resolution.explanation,
                  solution.text,
                  resolution.language ?? locale,
                  question.text,
                )}
              />
            </p>
          </div>
        </section>
      )}
      {!active && resolution && score?.round?.roundId === round.id && (
        <ScoreBreakdown round={score.round} />
      )}
    </section>
  );
}
