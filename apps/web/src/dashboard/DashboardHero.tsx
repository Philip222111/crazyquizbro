import { useI18n } from "../i18n/LanguageProvider";
import { ArrowRight, ChevronDown, Play } from "lucide-react";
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
            t("Deine Arena.")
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
        <p>
          {t("Solo trainieren, gegen Bots antreten und Wissenswelten entdecken.")}
        </p>
        <div className="dash-hero-actions">
          <Link className="ds-button ds-button--primary" to="/training">
            <Play size={18} aria-hidden="true" /> {t("Training öffnen")}
          </Link>
          <Link className="ds-button ds-button--outline" to="/play">
            {t("Spielmodi entdecken")}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <a className="dash-hero-jump" href="#wissenswelten">
            {t("Wissenswelten ansehen")}{" "}
            <ChevronDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
