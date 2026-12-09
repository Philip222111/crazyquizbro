import { useI18n } from "../i18n/LanguageProvider";
import { ArrowRight, Compass, Swords } from "lucide-react";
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
        <p className="dash-kicker">{t("Willkommen bei MINDCLASH")}</p>
        <h1 id="dashboard-title">
          {guest ? (
            <>
              {t("Dein Wissen.")}
              <br />
              <em>{t("Deine Arena.")}</em>
            </>
          ) : visitor.kind === "account" ? (
            <>
              {t("Willkommen zurück,")}
              <br />
              <em>{visitor.displayName}</em>
            </>
          ) : (
            <>
              {label(greetings[visitor.kind])},<br />
              <em>{visitor.player.name}</em>
            </>
          )}
        </h1>
        <p className="dash-hero-description">
          {t(
            "Entdecke die Wissenswelten und lerne die Spielmodi kennen. Hier beginnt dein Weg in die Arena.",
          )}
        </p>
        <div className="dash-hero-actions">
          <Link className="ds-button ds-button--primary" to="/play">
            <Swords size={18} aria-hidden="true" />
            {t("Spielmodi entdecken")}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="ds-button ds-button--outline" to="/training">
            {t("Training öffnen")}
          </Link>
          <a className="ds-button ds-button--outline" href="#wissenswelten">
            <Compass size={18} aria-hidden="true" />
            {t("Wissenswelten ansehen")}
          </a>
        </div>
      </div>
      <img
        className="dash-hero-art"
        src="/branding/dashboard-arena.svg"
        alt=""
        width="680"
        height="432"
        fetchPriority="high"
      />
    </section>
  );
}
