import { Check, Flag } from "lucide-react";
import { pyramidRules, type PyramidProgress } from "@mindclash/shared/game";
import { useI18n } from "../i18n/LanguageProvider";
import "./pyramid.css";

const names = {
  EASY: "Einfach",
  MEDIUM: "Mittel",
  HARD: "Schwierig",
  EXPERT: "Experte",
} as const;

export function PyramidBoard({
  progress,
  round,
}: {
  progress?: PyramidProgress;
  round?: number;
}) {
  const { t, locale } = useI18n();
  const points = new Intl.NumberFormat(locale);
  const { tiers, questionsPerTier } = pyramidRules;
  const secured = Math.floor((progress?.cleared ?? 0) / questionsPerTier);
  const current = round ? Math.ceil(round / questionsPerTier) : undefined;
  return (
    <section className="pyramid-board" aria-label={t("Gewinnstufen")}>
      {progress && (
        <p className="pyramid-status" role="status">
          {t("{count} Gewinnpunkte gesichert", {
            count: points.format(progress.points),
          })}
          {progress.roundCleared !== null && (
            <span>
              {t(
                progress.roundCleared
                  ? "Eure Antwort war richtig."
                  : "Die Gruppe hat diese Frage nicht geschafft.",
              )}
            </span>
          )}
        </p>
      )}
      <ol reversed aria-label={t("Gewinnstufen")}>
        {[...tiers].reverse().map(({ difficulty, points: reward }, index) => {
          const tier = tiers.length - index;
          return (
            <li
              key={difficulty}
              aria-current={tier === current ? "step" : undefined}
            >
              {tier <= secured ? (
                <Check size={16} aria-label={t("Gesichert")} />
              ) : (
                <Flag size={16} aria-hidden="true" />
              )}
              <span>{t(names[difficulty])}</span>
              <strong>{points.format(reward)}</strong>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
