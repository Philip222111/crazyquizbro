import { PuzzleText } from "../components/PuzzleText";
import { useState } from "react";
import { BookOpen, Check, ChevronDown, Clock3, X } from "lucide-react";
import type { GameSnapshot } from "@mindclash/shared/game";
import { useI18n } from "../i18n/LanguageProvider";
import { outcomeLabels } from "./MatchPanels";

export function releasedAnswer(round: GameSnapshot["round"]) {
  if (
    !round?.question ||
    !round.resolution ||
    (round.phase !== "RESOLVED" && round.phase !== "COMPLETED")
  )
    return;
  const { question, resolution } = round;
  const correct = question.options.find(
    (o) => o.id === resolution.correctOptionId,
  );
  if (!correct) return;
  return {
    number: round.number,
    question: question.text,
    outcome: resolution.outcome,
    selected: question.options.find((o) => o.id === resolution.selectedOptionId)
      ?.text,
    solution: correct.text,
    explanation: resolution.explanation,
  };
}
export type ReviewEntry = NonNullable<ReturnType<typeof releasedAnswer>>;

export function AnswerReview({
  entries,
  total,
}: {
  entries: ReviewEntry[];
  total: number;
}) {
  const { t, label } = useI18n();
  const [errorsOnly, filter] = useState(false);
  if (!entries.length) return null;
  const mistakes = entries.filter((e) => e.outcome !== "CORRECT");
  const visible = errorsOnly ? mistakes : entries;
  return (
    <details className="answer-review">
      <summary>
        <BookOpen size={19} aria-hidden="true" />
        {t("Antworten ansehen")} · {entries.length}/{total}
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      {entries.length < total && (
        <p>
          {t(
            "Hier siehst du nur die Auflösungen, die seit dem letzten Laden angekommen sind.",
          )}
        </p>
      )}
      {mistakes.length > 0 && (
        <label>
          <input
            type="checkbox"
            checked={errorsOnly}
            onChange={(e) => filter(e.target.checked)}
          />
          {t("Nur Fehler und Zeitüberschreitungen")} ({mistakes.length})
        </label>
      )}
      <ol>
        {visible.map((item) => {
          const Icon =
            item.outcome === "CORRECT"
              ? Check
              : item.outcome === "TIMEOUT"
                ? Clock3
                : X;
          return (
            <li key={item.number} data-result={item.outcome}>
              <div>
                <Icon size={17} aria-hidden="true" />
                {t("Runde")} {item.number} ·{" "}
                {label(outcomeLabels[item.outcome])}
              </div>
              <h2><PuzzleText text={item.question} /></h2>
              <dl>
                <dt>{t("Deine Antwort")}</dt>
                <dd><PuzzleText text={item.selected ?? t("Keine Antwort")} /></dd>
                {item.outcome !== "CORRECT" && (
                  <>
                    <dt>{t("Richtige Lösung")}</dt>
                    <dd><PuzzleText text={item.solution} /></dd>
                  </>
                )}
              </dl>
              {item.explanation && <p><PuzzleText text={item.explanation} /></p>}
            </li>
          );
        })}
      </ol>
    </details>
  );
}
