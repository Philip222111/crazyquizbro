import { useAuth } from "../auth/AuthProvider";
import { usePlayer } from "../profiles/PlayerProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { FlightDeck } from "./FlightDeck";
import "./core.css";

export default function CoreHome() {
  const { t } = useI18n();
  const { profile } = usePlayer();
  const { state } = useAuth();
  const name =
    state.status === "authenticated"
      ? (profile?.displayName ?? state.user.displayName)
      : t("Gast");
  return (
    <article className="core-page core-home">
      <FlightDeck name={name} />
    </article>
  );
}
