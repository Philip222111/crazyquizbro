import { equation, verifiedSteps } from "./calculation";
import { PuzzleText } from "../components/PuzzleText";
import { useState, type Ref } from "react";
import { BookOpen, Check, ChevronDown, Clock3, X } from "lucide-react";
import { PracticeTopic } from "./PracticeTopic";
import { ReportQuestion } from "./ReportQuestion";
import type { ReportTicket, ReviewEntry } from "@mindclash/shared/game";
import { useI18n } from "../i18n/LanguageProvider";
import { outcomeLabels } from "../i18n/questionLabels";

export function AnswerReview({
  reviewRef,
  account,
  matchId,
  practiceEnabled,
  entries,
  total,
}: {
  reviewRef?: Ref<HTMLDetailsElement>;
  account: string;
  matchId: string;
  practiceEnabled: boolean;
  entries: ReviewEntry[];
  total: number;
}) {
  const { t, label } = useI18n();
  const [errorsOnly, filter] = useState(false);
  const [reports, update] = useState<Record<number, ReportTicket>>({});
  if (!total) return null;
  const mistakes = entries.filter((e) => e.outcome !== "CORRECT");
  const visible = errorsOnly ? mistakes : entries;
  return (
    <details className="answer-review" ref={reviewRef}>
      <summary>
        <BookOpen size={19} aria-hidden="true" />
        {t("Antworten ansehen")} · {entries.length}/{total}
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      {entries.length < total && (
        <p>{t("Eine vorgesehene Frage ist nicht mehr verfügbar.")}</p>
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
      {practiceEnabled && mistakes.length >= 2 && (
        <PracticeTopic
          account={account}
          matchId={matchId}
          mistakes={mistakes}
        />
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
              <h2 lang={item.language}>
                <PuzzleText text={item.question} />
              </h2>
              <dl>
                <dt>{t("Deine Antwort")}</dt>
                <dd lang={item.selected ? item.language : undefined}>
                  <PuzzleText text={item.selected ?? t("Keine Antwort")} />
                </dd>
                {item.outcome !== "CORRECT" && (
                  <>
                    <dt>{t("Richtige Lösung")}</dt>
                    <dd lang={item.language}>
                      <PuzzleText text={item.solution} />
                    </dd>
                  </>
                )}
              </dl>
              {item.explanation && (
                <p lang={item.language}>
                  <PuzzleText text={item.explanation} />
                </p>
              )}
              <Calculation item={item} />
              <ReportQuestion
                account={account}
                matchId={matchId}
                item={item}
                ticket={reports[item.number] ?? item.ticket}
                onReport={(ticket) =>
                  update((current) => ({ ...current, [item.number]: ticket }))
                }
              />
            </li>
          );
        })}
      </ol>
    </details>
  );
}

function Calculation({ item }: { item: ReviewEntry }) {
  const { t } = useI18n();
  const steps = verifiedSteps(item.explanation, item.solution);
  if (!steps.length) return null;
  return (
    <div className="review-calculation">
      <strong>{t("Rechenschritte")}</strong>
      {steps.map((step, index) => (
        <p key={index} dir="ltr">
          {equation(step)}
        </p>
      ))}
    </div>
  );
}
