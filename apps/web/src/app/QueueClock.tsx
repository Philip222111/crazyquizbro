import { useEffect, useState } from "react";
import { useI18n } from "../i18n/LanguageProvider";

// Only the server can end a search. At zero keep checking for a late match.
export function QueueClock({
  expiresAt,
  progress = false,
}: {
  expiresAt: string;
  progress?: boolean;
}) {
  const { t } = useI18n();
  const [now, setNow] = useState(Date.now);
  const remaining = Math.max(
    0,
    Math.ceil((Date.parse(expiresAt) - now) / 1000),
  );
  const [initial] = useState(remaining);
  const running = remaining > 0;
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const interval = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);
  return (
    <>
      <time role="timer" dateTime={expiresAt}>
        {t("Noch {count} s", { count: remaining })}
      </time>
      {progress && (
        <span className="queue-track" aria-hidden="true">
          <span
            style={{
              width: Math.min(1, remaining / Math.max(initial, 1)) * 100 + "%",
            }}
          />
        </span>
      )}
    </>
  );
}
