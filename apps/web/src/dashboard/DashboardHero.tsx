import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n/LanguageProvider";
import type { DashboardVisitor } from "./contracts";

export function DashboardHero({
  visitor,
  children,
}: {
  visitor: DashboardVisitor;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const title =
    visitor.kind === "guest"
      ? t("Schnellstart")
      : visitor.kind === "account"
        ? visitor.displayName
        : visitor.player.name;
  return (
    <section className="dash-hero" aria-labelledby="dashboard-title">
      <div>
        <h1 id="dashboard-title">{title}</h1>
        <div className="dash-hero-actions">
          <Link className="ds-button ds-button--primary" to="/training">
            {t("Training öffnen")}
          </Link>
          <Link className="ds-button ds-button--outline" to="/play">
            {t("Spielmodi entdecken")}
          </Link>
        </div>
      </div>
      {children}
    </section>
  );
}
