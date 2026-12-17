import { EyeOff, Globe2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { OwnProfile } from "@mindclash/shared";
import { useAuthAction } from "../auth/AuthFields";
import { Button, Modal } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import "./rankings.css";
import { usePlayer } from "../profiles/PlayerProvider";

export function RankingVisibility({
  profile,
  placement = "board",
}: {
  profile: OwnProfile;
  placement?: "board" | "intro" | "ranked";
}) {
  const { t } = useI18n();
  const player = usePlayer();
  const action = useAuthAction();
  const [open, setOpen] = useState(
    profile.visibilityChosen === false && !profile.privacy.publicProfile,
  );
  const isPublic = profile.privacy.publicProfile;

  function choose(publicProfile: boolean) {
    void action.run(async () => {
      await player.save({
        revision: profile.revision,
        privacy: { ...profile.privacy, publicProfile },
      });
      setOpen(false);
    });
  }

  return (
    <>
      {placement === "ranked" ? (
        <Button onClick={() => setOpen(true)}>
          <Globe2 size={18} aria-hidden /> {t("Profil für Ranked freigeben")}
        </Button>
      ) : (
        placement === "board" && (
          <Button variant="outline" onClick={() => setOpen(true)}>
            {isPublic ? (
              <Globe2 size={18} aria-hidden />
            ) : (
              <EyeOff size={18} aria-hidden />
            )}
            {isPublic ? t("Öffentliches Profil") : t("Privates Profil")}
          </Button>
        )
      )}
      <Modal
        open={open}
        close={() => !action.pending && setOpen(false)}
        title={t("Dein Profil in der Rangliste")}
      >
        <div className="ranking-visibility">
          <p>
            {t("Für Ranked brauchst du ein öffentliches Profil.")}{" "}
            {t(
              "Training und Unranked kannst du auch mit privatem Profil spielen.",
            )}
          </p>
          <section>
            <Globe2 aria-hidden />
            <h4>{t("Öffentliches Profil")}</h4>
            <p>
              {t(
                "Du kannst alle Modi spielen. Nach dem ersten Ranked-Match sehen alle deinen Platz, Rang, deine Ranked-Punkte, Matchzahl und Siegquote. Dein Profil mit Name, @Benutzername, Avatar und Banner ist öffentlich verlinkt.",
              )}
            </p>
          </section>
          <section>
            <EyeOff aria-hidden />
            <h4>{t("Privates Profil")}</h4>
            <p>
              {t(
                "Du kannst Pyramide, Training und Unranked spielen. Dein Profil bleibt privat und du erscheinst in keiner Rangliste. Deine Ranked-Punkte bleiben gespeichert. Mitspieler sehen weiterhin deinen Spielernamen.",
              )}
            </p>
          </section>
          <p>
            {t(
              "Deine E-Mail bleibt privat. Unter Datenschutz kannst du die Auswahl ändern und Bio, Interessen, Wissenssignatur und Beitrittsdatum einzeln freigeben.",
            )}
          </p>
          <Link to="/settings?bereich=Datenschutz">
            <ShieldCheck size={17} aria-hidden /> {t("Datenschutz")}
          </Link>
        </div>
        {action.error && <p role="alert">{action.error}</p>}
        <div className="ds-actions ranking-options">
          <Button
            variant="outline"
            disabled={player.busy || action.pending}
            onClick={() => choose(true)}
          >
            {t("Öffentlich spielen")}
          </Button>
          <Button
            variant="outline"
            disabled={player.busy || action.pending}
            onClick={() => choose(false)}
          >
            {t("Privat spielen")}
          </Button>
        </div>
      </Modal>
    </>
  );
}
