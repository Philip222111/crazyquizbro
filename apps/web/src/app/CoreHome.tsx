import { useLocation } from "react-router-dom";
import { lazy, Suspense } from "react";
import { useAuth } from "../auth/AuthProvider";
import { usePlayer } from "../profiles/PlayerProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { FlightDeck } from "./FlightDeck";
import "./core.css";

const Goals = lazy(() => import("../training/Progress"));
const KnowledgePassport = lazy(async () => {
  const [art] = await Promise.all([
    import("../profiles/ProfileArt"),
    import("../profiles/profiles.css"),
  ]);
  return { default: art.KnowledgePassport };
});

export default function CoreHome() {
  const { t } = useI18n();
  const { profile } = usePlayer();
  const { state } = useAuth();
  const navigation = useLocation().state as { accountRemoved?: boolean } | null;
  const name =
    state.status === "authenticated"
      ? (profile?.displayName ?? state.user.displayName)
      : t("Gast");
  return (
    <article className="core-page core-home">
      {state.status === "guest" && navigation?.accountRemoved === true && (
        <p role="status">
          {t(
            "Dein Konto wurde anonymisiert und deine Sitzungen wurden beendet.",
          )}
        </p>
      )}
      <FlightDeck name={name} />
      {state.status === "authenticated" && (
        <Suspense fallback={null}>
          <Goals />
        </Suspense>
      )}
      {state.status === "authenticated" &&
        profile?.id === state.user.id &&
        profile.settings.showInterestsOnDashboard &&
        profile.interestTopics.length > 0 && (
          <Suspense fallback={null}>
            <KnowledgePassport topics={profile.interestTopics} />
          </Suspense>
        )}
    </article>
  );
}
