import { useLayoutEffect, useRef, useState } from "react";
import { Flame, Layers3, Trophy, Zap } from "lucide-react";
import type { GameSnapshot } from "@mindclash/shared/game";
import type {
  ComboMilestone,
  RoundScoreBreakdown,
} from "@mindclash/shared/scoring";

const formatter = new Intl.NumberFormat("de-CH");
export const points = (value: number) => formatter.format(value);
const milestones: Record<ComboMilestone, string> = {
  DOUBLE_STRIKE: "Double Strike",
  TRIPLE_STRIKE: "Triple Strike",
  KNOWLEDGE_RUSH: "Knowledge Rush",
  BRAINSTORM: "Brainstorm",
  MINDCLASH_OVERDRIVE: "Mindclash Overdrive",
};
export function ScoreCounter({
  total,
  motion,
}: {
  total: number;
  motion: boolean;
}) {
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
      const amount = Math.min(1, (now - started) / 420);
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
          {points(total)} bestätigte Punkte
        </span>
        <small>Punkte</small>
      </div>
    </div>
  );
}

export function ComboIndicator({ snapshot }: { snapshot: GameSnapshot }) {
  const score = snapshot.scoring;
  if (!score || score.strategy !== "STANDARD" || score.combo < 2) return null;
  return (
    <p className="match-combo">
      <Flame size={15} aria-hidden="true" /> Combo ×
      {(snapshot.presentation.comboMultiplierBps / 10_000).toFixed(2)}
      <span>{score.combo} in Folge</span>
    </p>
  );
}

export function ScoreBreakdown({ round }: { round: RoundScoreBreakdown }) {
  return (
    <section className="match-breakdown" aria-label="Punkteaufschlüsselung">
      <div className="match-breakdown-title">
        <strong>+{points(round.total)}</strong> Punkte
      </div>
      <dl>
        <div>
          <dt>
            <Layers3 size={15} aria-hidden="true" /> Basis
          </dt>
          <dd>+{points(round.base)}</dd>
        </div>
        {round.strategy === "STANDARD" && (
          <>
            <div>
              <dt>
                <Zap size={15} aria-hidden="true" /> Speed
              </dt>
              <dd>+{points(round.speedBonus)}</dd>
            </div>
            <div>
              <dt>
                <Flame size={15} aria-hidden="true" /> Combo
              </dt>
              <dd>+{points(round.comboBonus)}</dd>
            </div>
          </>
        )}
      </dl>
      {round.milestone && (
        <p className="match-milestone">
          <Flame size={17} aria-hidden="true" />
          {milestones[round.milestone]}
        </p>
      )}
      {round.strategy === "STANDARD" &&
        round.comboBefore > 1 &&
        !round.comboAfter && <p className="match-combo-lost">Combo beendet</p>}
    </section>
  );
}
