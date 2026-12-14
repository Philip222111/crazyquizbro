import { useState } from "react";
import { Orbit, type OrbitMode } from "./Orbit";
import { Play } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { usePlayer } from "../profiles/PlayerProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { KnowledgeDiscovery } from "../dashboard/KnowledgeDiscovery";
import { CoreModeCards } from "./CorePlay";
import { CoreProgress } from "./CoreOnlinePages";
import { useCoreFeatures } from "./CoreFeatures";
import type { ShellContext } from "./Shell";
import "../dashboard/dashboard.css";
import "./core.css";

export default function CoreHome() {
  const [preview, setPreview] = useState<OrbitMode>("idle");
  const { t } = useI18n();
  const { profile } = usePlayer();
  const { network } = useOutletContext<ShellContext>();
  const { online, training } = useCoreFeatures();
  return (
    <article className="dashboard core-page core-home">
      <div className="core-home-top" data-modes={online || training}>
        <section className="dash-hero" aria-labelledby="core-hero">
          <Orbit mode={preview} />
          <div className="dash-hero-copy">
            <h1 id="core-hero">{t("Wie viel weisst du wirklich?")}</h1>
            <p>{t("Beantworte Quizfragen und entdecke neue Wissenswelten.")}</p>
            <div className="dash-hero-actions">
              <Link className="ds-button ds-button--primary" to="/play">
                <Play size={18} aria-hidden="true" /> {t("Spielen")}
              </Link>
            </div>
          </div>
        </section>
        {(online || training) && (
          <section
            className="core-home-modes"
            aria-labelledby="core-mode-title"
          >
            <h2 id="core-mode-title">{t("Spielmodi")}</h2>
            <CoreModeCards home onPreview={setPreview} />
          </section>
        )}
      </div>
      <CoreProgress compact />
      <KnowledgeDiscovery
        compact
        offline={network === "offline"}
        accountId={profile?.id}
        favorites={profile?.knowledge.favorites}
      />
    </article>
  );
}
