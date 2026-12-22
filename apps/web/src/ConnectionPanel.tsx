import { RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { worldTheme } from "./design-system/themes";
import { categoryName } from "./i18n/categories";
import { useI18n } from "./i18n/LanguageProvider";
import { useEffect, useState } from "react";
import { API, type PublicCategory } from "@mindclash/shared";
import { getHealth, getVersion, getCategories } from "./system-data";
import { ApiClientError } from "./api-client";

type Status = "loading" | "online" | "offline" | "degraded";
type Dashboard = {
  status: Status;
  healthError?: string;
  version?: string;
  categoryError?: string;
  categories?: { total: number; roots: PublicCategory[] };
};

const labels: Record<Status, string> = {
  online: "Verbunden",
  offline: "Nicht erreichbar",
  loading: "Prüfung läuft …",
  degraded: "Datenbank nicht bereit",
};
function failure(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Die Daten konnten nicht geladen werden.";
}

export function ConnectionPanel() {
  const { t, locale, label: localized } = useI18n();
  const [view, setView] = useState<Dashboard>({ status: "loading" });
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const update = (fields: Partial<Dashboard>) => {
      if (!signal.aborted) setView((current) => ({ ...current, ...fields }));
    };
    void getHealth(signal).then(
      (health) =>
        update({ status: health.status === "ok" ? "online" : "degraded" }),
      (error: unknown) =>
        update({ status: "offline", healthError: failure(error) }),
    );
    void getVersion(signal).then(
      (result) => update({ version: result.version }),
      () => update({ version: undefined }),
    );
    void getCategories(signal).then(
      (categories) => update({ categories }),
      (error: unknown) => update({ categoryError: failure(error) }),
    );
    return () => controller.abort();
  }, [attempt]);

  const descriptions = {
    loading: "Die Statusanfrage wird an den Server gesendet.",
    online: "Der Server hat die letzte Statusanfrage bestätigt.",
    degraded:
      "Das Backend antwortet, kann aber keine Datenbankverbindung herstellen.",
    offline: view.healthError ?? "Keine gültige Antwort vom Backend.",
  };

  return (
    <>
      <section aria-labelledby="connection" className="panel">
        <div className="panelhead">
          <h2 id="connection">{t("Backend-Verbindung")}</h2>
          <span className="mono">{t("HTTP / GET")}</span>
        </div>
        <div role="status" className={"status " + view.status}>
          <i />
          {localized(labels[view.status])}
        </div>
        <p>{localized(descriptions[view.status])}</p>
        <div className="panelbottom">
          <div>
            <code>{API.health}</code>
            {view.version && (
              <p>
                {t("API-Version:")} <span className="mono">{view.version}</span>
              </p>
            )}
          </div>
          <button
            className="ds-button ds-button--outline"
            disabled={view.status === "loading"}
            onClick={() => {
              setView({ status: "loading" });
              retry((n) => n + 1);
            }}
          >
            <RefreshCw size={18} aria-hidden />
            {t("Erneut prüfen")}
          </button>
        </div>
      </section>
      {(view.categories || view.categoryError) && (
        <section
          aria-labelledby="category-list"
          className="panel category-panel"
        >
          <div className="panelhead">
            <h2 id="category-list">
              {view.categories
                ? t("{count} Hauptkategorien", { count: view.categories.total })
                : t("Hauptkategorien")}
            </h2>
            <Link className="ds-button ds-button--ghost" to="/universe">
              {t("Wissenswelten")}
            </Link>
          </div>
          {view.categoryError && <p>{localized(view.categoryError)}</p>}
          {view.categories &&
            (view.categories.roots.length === 0 ? (
              <p>{t("Keine aktiven Hauptkategorien vorhanden.")}</p>
            ) : (
              <>
                {view.categories.roots.length < view.categories.total && (
                  <p>
                    {view.categories.roots.length} {t("werden angezeigt.")}
                  </p>
                )}
                <ul>
                  {view.categories.roots.map((category) => {
                    const Icon = worldTheme(category.slug).icon;
                    return (
                      <li key={category.id}>
                        <Icon size={21} aria-hidden />
                        {categoryName(category.slug, locale, category.name)}
                      </li>
                    );
                  })}
                </ul>
              </>
            ))}
        </section>
      )}
    </>
  );
}
