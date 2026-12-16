import { useI18n } from "../i18n/LanguageProvider";
import { LoadingState, Skeleton } from "../components/ui";

export function PageLoading() {
  const { t } = useI18n();
  return (
    <div className="route-loading">
      <LoadingState title={t("Ansicht wird geladen")}>
        {t("Die Seite wird geöffnet.")}
      </LoadingState>
      <div className="route-loading-grid" aria-hidden="true">
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
    </div>
  );
}
