import { Activity, CloudOff, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button, Spinner } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { useCoreFeatures } from "./CoreFeatures";
import "./catalog-status.css";

export function CatalogStatus({
  children,
  role,
  reload,
  retrying,
  compact,
}: {
  children: ReactNode;
  role?: "alert" | "status";
  reload?: () => void;
  retrying?: boolean;
  compact?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="ds-card catalog-status" data-compact={compact} role={role}>
      <span className="catalog-symbol" aria-hidden>
        {reload ? <CloudOff size={27} /> : <Spinner decorative />}
      </span>
      {children}
      {reload && (
        <Button onClick={reload} loading={retrying}>
          {!retrying && <RefreshCw size={18} aria-hidden />}
          {retrying ? t("Wird geladen …") : t("Erneut laden")}
        </Button>
      )}
      {reload && !compact && (
        <Link to="/system">
          <Activity size={18} aria-hidden />
          {t("Systemstatus")}
        </Link>
      )}
    </div>
  );
}

export function ModeStatus({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { checking, failed, reload, retrying, online, training } =
    useCoreFeatures();
  if (!checking && !failed) return null;
  const stale = !checking && (online || training);
  return (
    <CatalogStatus
      role={checking ? "status" : "alert"}
      reload={failed ? reload : undefined}
      retrying={retrying}
      compact={compact || stale}
    >
      <p>
        {checking
          ? t("Wird geladen …")
          : t("Die Spielmodi konnten nicht geladen werden.")}
        {stale && " " + t("Letzter bestätigter Stand.")}
      </p>
    </CatalogStatus>
  );
}
