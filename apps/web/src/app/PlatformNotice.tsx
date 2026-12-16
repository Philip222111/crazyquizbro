import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, object } from "../api-client";
interface Platform {
  maintenance: boolean;
  message?: string;
  until?: string;
  announcements: { id: string; title: string; message: string }[];
}
export function usePlatform() {
  const [value, setValue] = useState<Platform>();
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    const refresh = async () => {
      if (document.visibilityState !== "visible" || pending) return;
      pending = true;
      try {
        const next = await api.get(
          "/api/v1/platform",
          (body) => object(body).data as Platform,
          {
            signal: controller.signal,
            retry: false,
          },
        );
        if (!controller.signal.aborted) setValue(next);
      } catch {
        // Keep the last successful status until the next refresh.
      } finally {
        pending = false;
      }
    };
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 30000);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(timer);
    };
  }, []);
  return value;
}
export function PlatformNotice({ platform }: { platform: Platform }) {
  const { t, locale } = useI18n();
  if (platform.maintenance)
    return (
      <section role="status" className="ds-card">
        <h1>{t("Wartungsarbeiten")}</h1>
        <p>{platform.message}</p>
        {platform.until && (
          <p>
            {t("Angekündigtes Ende")}{" "}
            <time dateTime={platform.until}>
              {new Date(platform.until).toLocaleString(locale)}
            </time>
          </p>
        )}
        <Link to="/system">{t("Systemstatus")}</Link>
      </section>
    );
  return (
    <aside aria-label={t("Plattformankündigungen")}>
      {platform.announcements.map((item) => (
        <section key={item.id} className="ds-card">
          <h2>{item.title}</h2>
          <p>{item.message}</p>
        </section>
      ))}
    </aside>
  );
}
