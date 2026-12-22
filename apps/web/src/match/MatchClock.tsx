import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { TimeDial } from "./TimeDial";
import { audio } from "../audio/AudioService";
import { remaining, timerTone, type ClockSample } from "./state";

export function MatchClock({
  clock,
  deadline,
  duration,
  onExpired,
  paused = false,
  countdown = false,
  sound = false,
}: {
  clock: ClockSample;
  deadline: string;
  duration: number;
  onExpired?: () => void;
  paused?: boolean;
  countdown?: boolean;
  sound?: boolean;
}) {
  const { t } = useI18n();
  const [tick, setTick] = useState(() => performance.now());
  const expired = useRef(false);
  const previousSecond = useRef<number | undefined>(undefined);
  const ms = remaining(clock, deadline, paused ? clock.measuredAt : tick);
  const seconds = Math.ceil(ms / 1000);
  const tone = timerTone(ms, duration);
  useEffect(() => {
    if (paused) return;
    const refresh = () => {
      if (!document.hidden) setTick(performance.now());
    };
    const interval = window.setInterval(refresh, 100);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [paused]);
  useEffect(() => {
    if (paused) return;
    if (ms > 0) expired.current = false;
    if (ms === 0 && !expired.current) {
      expired.current = true;
      onExpired?.();
    }
    if (seconds === previousSecond.current || document.hidden) return;
    if (sound && countdown && seconds > 0 && seconds <= 3)
      void audio.play("countdown");
    if (sound && !countdown && seconds === 5 && previousSecond.current === 6)
      void audio.play("timeWarning");
    previousSecond.current = seconds;
  }, [ms, seconds, countdown, sound, onExpired, paused]);
  if (countdown)
    return (
      <div className="match-countdown-figure">
        <TimeDial fraction={ms / duration} />
        <span key={seconds} aria-hidden="true">
          {seconds || "GO"}
        </span>
        <p className="match-sr" role="status">
          {seconds
            ? t("Start in {count} Sekunden", { count: seconds })
            : t("Warte auf Fragenfreigabe")}
        </p>
      </div>
    );

  const announcement =
    seconds === 10 || seconds === 5
      ? t("{count} Sekunden verbleibend", { count: seconds })
      : seconds === 0
        ? t("Antwortzeit abgelaufen")
        : "";
  return (
    <div className="match-clock" data-tone={tone}>
      <div className="match-clock-line">
        <TimeDial fraction={ms / duration} />
        <strong
          role="timer"
          aria-live="off"
          aria-label={t("{count} Sekunden verbleibend", { count: seconds })}
        >
          {seconds}
          <small> {t("s")}</small>
        </strong>
      </div>
      <span className="match-sr">{t("Antwortzeit")}</span>
      <span className="match-sr" role="status">
        {announcement}
      </span>
    </div>
  );
}
