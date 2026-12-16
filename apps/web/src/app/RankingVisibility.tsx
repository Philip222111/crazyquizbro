import { EyeOff, Globe2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { OwnProfile } from "@mindclash/shared";
import { useAuthAction } from "../auth/AuthFields";
import { Button, Modal } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { usePlayer } from "../profiles/PlayerProvider";

export function RankingVisibility({ profile }: { profile: OwnProfile }) {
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
      <Button variant="outline" onClick={() => setOpen(true)}>
        {isPublic ? <Globe2 size={18} aria-hidden /> : <EyeOff size={18} aria-hidden />}
        {t("Profil")} · {isPublic ? t("Öffentlich") : t("Anonym")}
      </Button>
      <Modal open={open} close={() => !action.pending && setOpen(false)} title={t("Dein Profil in der Rangliste")}>
        <div className="ranking-visibility">
          <p>{t("Platz, Rang, Ranked-Punkte und Anzahl der Ranked-Matches sind immer sichtbar.")}</p>
          <section>
            <Globe2 aria-hidden />
            <h4>{t("Öffentlich")}</h4>
            <p>{t("Alle können dein Profil über die Rangliste öffnen und deinen Namen, @Benutzernamen, Avatar und Banner sehen.")}</p>
          </section>
          <section>
            <EyeOff aria-hidden />
            <h4>{t("Anonym")}</h4>
            <p>{t("Dein Profil bleibt privat. Die Rangliste zeigt weder deinen Namen noch dein Bild oder einen Profillink.")}</p>
          </section>
          <p>{t("Deine E-Mail bleibt privat. Unter Datenschutz kannst du die Auswahl ändern und Bio, Interessen, Wissenssignatur und Beitrittsdatum einzeln freigeben.")}</p>
          <Link to="/settings?bereich=Datenschutz">
            <ShieldCheck size={17} aria-hidden /> {t("Datenschutz")}
          </Link>
          {action.error && <p role="alert">{action.error}</p>}
          <div className="ds-actions">
            <Button disabled={player.busy || action.pending} onClick={() => choose(true)}>
              {t("Öffentlich spielen")}
            </Button>
            <Button variant="outline" disabled={player.busy || action.pending} onClick={() => choose(false)}>
              {t("Anonym spielen")}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
