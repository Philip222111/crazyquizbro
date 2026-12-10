import { useI18n } from "../i18n/LanguageProvider";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { DashboardVisitor } from "./contracts";

export function DashboardHero({ visitor }: { visitor: DashboardVisitor }) {
  const { t, label } = useI18n();
  const guest = visitor.kind === "guest";
  const greetings = {
    new: "Willkommen",
    returning: "Willkommen zurück",
    progress: "Bereit für deinen nächsten Schritt",
    challenge: "Eine Herausforderung wartet",
  };
  return (
    <section className="dash-hero" aria-labelledby="dashboard-title">
      <div className="dash-hero-copy">
        <h1 id="dashboard-title">
          {guest ? (
            t("Dashboard")
          ) : visitor.kind === "account" ? (
            <>
              {t("Willkommen zurück,")} <em>{visitor.displayName}</em>
            </>
          ) : (
            <>
              {label(greetings[visitor.kind])}, <em>{visitor.player.name}</em>
            </>
          )}
        </h1>
        <div className="dash-hero-actions">
          <Link className="ds-button ds-button--primary" to="/training">
            {t("Training öffnen")} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link to="/play">{t("Spielmodi entdecken")}</Link>
          <a href="#wissenswelten">{t("Wissenswelten ansehen")}</a>
        </div>
      </div>
    </section>
  );
}
