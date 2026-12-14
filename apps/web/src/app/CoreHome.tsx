import { useState } from "react";
import type { OrbitMode } from "./Orbit";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayer } from "../profiles/PlayerProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { KnowledgeDiscovery } from "../dashboard/KnowledgeDiscovery";
import { CoreModeCards } from "./CorePlay";
import { FlightDeck } from "./FlightDeck";
import { useCoreFeatures } from "./CoreFeatures";
import type { ShellContext } from "./Shell";
import "../dashboard/dashboard.css";
import "./core.css";

export default function CoreHome() {
  const [preview, setPreview] = useState<OrbitMode>("idle");
  const { t } = useI18n();
  const { profile } = usePlayer();
  const { state } = useAuth();
  const account = state.status === "authenticated" ? state.user.id : "guest";
  const name =
    state.status === "authenticated"
      ? profile?.id === account
        ? profile.displayName
        : state.user.displayName
      : t("Gast");
  const { network } = useOutletContext<ShellContext>();
  const { online, training } = useCoreFeatures();
  return (
    <article className="dashboard core-page core-home">
      <div className="core-home-top" data-modes={online || training}>
        <FlightDeck
          key={account}
          account={account}
          name={name}
          mode={preview}
        />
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

      <KnowledgeDiscovery
        compact
        offline={network === "offline"}
        accountId={profile?.id}
        favorites={profile?.knowledge.favorites}
      />
    </article>
  );
}
