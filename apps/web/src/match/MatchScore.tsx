import { useI18n } from "../i18n/LanguageProvider";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Flame, Layers3, Trophy, Zap } from "lucide-react";
import type { GameSnapshot } from "@mindclash/shared/game";
import type { RoundScoreBreakdown } from "@mindclash/shared/scoring";

export function usePoints() {
  const { locale } = useI18n();
  return useMemo(() => {
    const format = new Intl.NumberFormat(locale);
    return (value: number) => format.format(value === 0 ? 0 : value);
  }, [locale]);
}
export function ScoreCounter({
  total,
  motion,
}: {
  total: number;
  motion: boolean;
}) {
  const points = usePoints();
  const { t } = useI18n();
  const previous = useRef(total);
  const [shown, setShown] = useState(total);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = total;
    if (!motion || document.hidden || from === total) {
      setShown(total);
      return;
    }
    setShown(from);
    const started = performance.now();
    let frame = 0;
    function animate(now: number) {
      const amount = Math.max(0, Math.min(1, (now - started) / 420));
      setShown(
        amount === 1 ? total : Math.round(from + (total - from) * amount),
      );
      if (amount < 1 && !document.hidden)
        frame = requestAnimationFrame(animate);
      else setShown(total);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [total, motion]);
  return (
    <div className="match-score-number">
      <Trophy size={18} aria-hidden="true" />
      <div>
        <strong aria-hidden="true" data-testid="visual-score">
          {points(motion ? shown : total)}
        </strong>
        <span className="match-sr" role="status">
          {points(total)} {t("bestätigte Punkte")}
        </span>
        <small>{t("Punkte")}</small>
      </div>
    </div>
  );
}

export function ComboIndicator({ snapshot }: { snapshot: GameSnapshot }) {
  const { t } = useI18n();
  const points = usePoints();
  const score = snapshot.scoring;
  if (!score || score.strategy !== "STANDARD" || score.combo < 2) return null;
  return (
    <p className="match-combo">
      <Flame size={15} aria-hidden="true" /> {t("Combo ×")}{points(score.combo)}
    </p>
  );
}

export function ScoreBreakdown({ round }: { round: RoundScoreBreakdown }) {
  const points = usePoints();
  const { t } = useI18n();
  return (
    <section
      className="match-breakdown"
      aria-label={t("Punkteaufschlüsselung")}
    >
      <div className="match-breakdown-title">
        <strong>+{points(round.total)}</strong> {t("Punkte")}
      </div>
      <dl>
        <div>
          <dt>
            <Layers3 size={15} aria-hidden="true" /> {t("Basis")}
          </dt>
          <dd>+{points(round.base)}</dd>
        </div>
        {round.strategy === "STANDARD" && (
          <>
            <div>
              <dt>
                <Zap size={15} aria-hidden="true" /> {t("Speed")}
              </dt>
              <dd>+{points(round.speedBonus)}</dd>
            </div>
            <div>
              <dt>
                <Flame size={15} aria-hidden="true" /> {t("Combo")}
              </dt>
              <dd>+{points(round.comboBonus)}</dd>
            </div>
          </>
        )}
      </dl>
      {round.milestone && (
        <p className="match-milestone">
          <Flame size={17} aria-hidden="true" />
          {t("Combo ×")}{points(round.comboAfter)}
        </p>
      )}
      {round.strategy === "STANDARD" &&
        round.comboBefore > 1 &&
        !round.comboAfter && (
          <p className="match-combo-lost">{t("Combo beendet")}</p>
        )}
    </section>
  );
}
