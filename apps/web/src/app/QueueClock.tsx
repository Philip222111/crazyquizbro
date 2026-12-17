import { useEffect, useState } from "react";
import { useI18n } from "../i18n/LanguageProvider";

// Only the server can end a search. At zero keep checking for a late match.
export function QueueClock({ expiresAt }: { expiresAt: string }) {
  const { t } = useI18n();
  const [now, setNow] = useState(Date.now);
  const remaining = Math.max(
    0,
    Math.ceil((Date.parse(expiresAt) - now) / 1000),
  );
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
    <time role="timer" dateTime={expiresAt}>
      {t("Noch {count} s", { count: remaining })}
    </time>
  );
}
