import { useI18n } from "../i18n/LanguageProvider";
import {
  Award,
  Check,
  CircleAlert,
  Clock3,
  Flag,
  Layers3,
  Shield,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "../components/ui";
import type { AudioCue } from "../audio/cues";

export const feedbackEvents = {
  correct: ["Richtige Antwort", "success", Check],
  incorrect: ["Falsche Antwort", "danger", CircleAlert],
  timerExpired: ["Zeit abgelaufen", "info", Clock3],
  roundStart: ["Runde beginnt", "info", Flag],
  roundEnd: ["Runde beendet", "info", Flag],
  points: ["Punktegewinn", "success", Zap],
  streak: ["Erfolgsserie", "success", Zap],
  powerUp: ["Power-up aktiviert", "brand", Shield],
  victory: ["Sieg", "success", Trophy],
  defeat: ["Niederlage", "danger", Shield],
  draw: ["Unentschieden", "info", Layers3],
  rankUp: ["Rangaufstieg", "brand", Award],
  levelUp: ["Levelaufstieg", "brand", Award],
  achievement: ["Achievement freigeschaltet", "brand", Award],
} as const satisfies Partial<
  Record<AudioCue, readonly [string, string, typeof Award]>
>;

export type FeedbackEvent = keyof typeof feedbackEvents;

export function GameFeedback({
  event,
  detail,
  cinematic = false,
  onDismiss,
}: {
  event: FeedbackEvent;
  detail?: string;
  cinematic?: boolean;
  onDismiss: () => void;
}) {
  const { t, label } = useI18n();
  const [title, tone, Icon] = feedbackEvents[event];
  return (
    <div className="motion-feedback">
      <div className="motion-feedback-event" data-tone={tone}>
        {cinematic && <span className="motion-cinematic" aria-hidden="true" />}
        <Icon size={28} aria-hidden="true" />
        <div role="status">
          <h3>{label(title)}</h3>
          {detail && <p>{detail}</p>}
        </div>
      </div>
      <div>
        <Button variant="outline" onClick={onDismiss}>
          {t("Rückmeldung schliessen")}
        </Button>
      </div>
    </div>
  );
}
