import {
  Check,
  Download,
  Eye,
  LogIn,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserRoundPlus,
} from "lucide-react";
import { useI18n } from "../i18n/LanguageProvider";
import { LanguageSelect } from "../i18n/LanguageSelect";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  playerLimits,
  type OwnProfile,
  type ProfilePrivacy,
} from "@mindclash/shared";
import { Dialog } from "../components/ui";
import { useAuth } from "../auth/AuthProvider";
import { formValues, useAuthAction } from "../auth/AuthFields";
import { profileApi } from "./profile-api";
import { usePlayer } from "./PlayerProvider";
import { TopicPicker } from "./TopicPicker";
import { GuestKnowledgeImport } from "./GuestKnowledgeImport";
import "./profiles.css";

const labels: Record<keyof ProfilePrivacy, string> = {
  publicProfile: "Öffentliches Spielerprofil",
  bio: "Kurzbeschreibung öffentlich anzeigen",
  interests: "Wissensinteressen öffentlich anzeigen",
  signature: "Zu den öffentlichen Interessen die Wissenssignatur anzeigen",
  joinedAt: "Beitrittsdatum öffentlich anzeigen",
};

export function ProfileSettingsPanel({
  section,
  compact = false,
}: {
  section: string;
  compact?: boolean;
}) {
  const { t, label } = useI18n();
  const { state } = useAuth();
  const player = usePlayer();
  if (section === "Sprache") return <LanguageSelect />;
  if (section === "Profil" && player.profile)
    return (
      <p>
        <Link to="/profile?bearbeiten=1">{t("Profil bearbeiten")}</Link>
      </p>
    );
  if (state.status === "guest")
    return (
      <div className="settings-guest">
        <ShieldCheck aria-hidden size={56} />
        <h3>{t("Deine Privatsphäre")}</h3>
        <p>
          {t("Für kontobezogene Einstellungen kannst du dich")} {t("anmelden")}.
        </p>
        <div className="ds-actions">
          <Link className="ds-button ds-button--primary" to="/login">
            <LogIn aria-hidden size={18} />
            {t("Anmelden")}
          </Link>
          <Link className="ds-button ds-button--outline" to="/register">
            <UserRoundPlus aria-hidden size={18} />
            {t("Konto erstellen")}
          </Link>
        </div>
      </div>
    );
  if (!player.profile)
    return (
      <div>
        <p role={player.error || state.status === "error" ? "alert" : "status"}>
          {player.error
            ? label(player.error)
            : state.status === "error"
              ? t("Die Sitzung konnte nicht geprüft werden.")
              : t("Kontodaten werden geladen …")}
        </p>
        {player.error && (
          <button type="button" onClick={player.reload}>
            {t("Erneut laden")}
          </button>
        )}
      </div>
    );
  return (
    <SettingsForm
      key={
        player.profile.id +
        ":" +
        section +
        ":" +
        player.profile.settings.language
      }
      profile={player.profile}
      section={section}
      compact={compact}
    />
  );
}

function SettingsForm({
  profile,
  section,
  compact,
}: {
  profile: OwnProfile;
  section: string;
  compact: boolean;
}) {
  const { label: localizedMessage, t, label } = useI18n();
  const player = usePlayer();
  const [settings, setSettings] = useState(profile.settings);
  const [privacy, setPrivacy] = useState(profile.privacy);
  const [loadout, setLoadout] = useState(profile.knowledge.loadout);
  const [revision, setRevision] = useState(profile.revision);
  const [saved, setSaved] = useState(false);
  const action = useAuthAction();
  const privateSection = section === "Datenschutz";
  const gameplay = section === "Gameplay";
  function reset(next: OwnProfile) {
    setSettings(next.settings);
    setPrivacy(next.privacy);
    setLoadout(next.knowledge.loadout);
    setRevision(next.revision);
  }
  return (
    <div className="profile-form">
      <form
        className="profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          void action.run(async () => {
            const data = privateSection
              ? { privacy }
              : gameplay
                ? { knowledge: { loadout } }
                : { settings };
            reset(await player.save({ revision, ...data }));
            setSaved(true);
          });
        }}
      >
        {privateSection ? (
          <>
            <div className="settings-privacy">
              <h3>{t("Was sehen andere?")}</h3>
              <Link
                className="ds-button ds-button--outline ds-button--sm"
                to="/profile?vorschau=1"
              >
                <Eye size={16} aria-hidden />
                {t("Öffentliche Ansicht prüfen")}
              </Link>
            </div>
            {(Object.keys(labels) as (keyof ProfilePrivacy)[])
              .filter(
                (key) =>
                  !compact ||
                  ["publicProfile", "bio", "joinedAt"].includes(key),
              )
              .map((key) => (
                <label className="profile-checkbox" key={key}>
                  <input
                    type="checkbox"
                    checked={privacy[key]}
                    disabled={
                      key !== "publicProfile" &&
                      (!privacy.publicProfile ||
                        (key === "signature" && !privacy.interests))
                    }
                    onChange={(event) => {
                      setPrivacy({ ...privacy, [key]: event.target.checked });
                      setSaved(false);
                    }}
                  />
                  {label(labels[key])}
                </label>
              ))}
          </>
        ) : gameplay ? (
          <TopicPicker
            title={t("Persönliche Themenauswahl")}
            rootsOnly={false}
            selected={loadout}
            limit={playerLimits.loadout}
            change={(next) => {
              setLoadout(next);
              setSaved(false);
            }}
          />
        ) : (
          <>
            <label className="profile-checkbox">
              <input
                type="checkbox"
                checked={settings.showInterestsOnDashboard}
                onChange={(event) => {
                  setSettings({
                    ...settings,
                    showInterestsOnDashboard: event.target.checked,
                  });
                  setSaved(false);
                }}
              />
              {t("Wissensinteressen auf meinem Dashboard anzeigen")}
            </label>
            <Link className="settings-profile-link" to="/profile?bearbeiten=1">
              {t("Profil bearbeiten")}
            </Link>
          </>
        )}
        {action.error && <p role="alert">{localizedMessage(action.error)}</p>}
        {saved && (
          <p role="status">{t("Deine Einstellungen wurden gespeichert.")}</p>
        )}
        {revision !== profile.revision && (
          <p role="status">
            {t("Inzwischen wurde ein neuer Kontostand geladen.")}
          </p>
        )}
        <div className="ds-actions settings-save">
          <button
            className="ds-button ds-button--primary"
            disabled={player.busy || revision !== profile.revision}
          >
            <Check size={18} aria-hidden />
            {t("Einstellungen speichern")}
          </button>
          <button
            type="button"
            className="ds-button ds-button--ghost"
            onClick={() => {
              reset(profile);
              setSaved(false);
            }}
          >
            <RotateCcw size={18} aria-hidden />
            {t("Aktuellen Stand übernehmen")}
          </button>
        </div>
      </form>
      {privateSection && <AccountData owner={profile.id} />}
      {gameplay && <GuestKnowledgeImport />}
    </div>
  );
}

function AccountData({ owner }: { owner: string }) {
  const { label: localizedMessage, t } = useI18n();
  const auth = useAuth();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const exportAction = useAuthAction();
  const deleteAction = useAuthAction();
  function download() {
    void exportAction.run(async () => {
      const data = await profileApi.export(owner);
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "mindclash-kontodaten.json";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
  return (
    <section className="profile-form">
      <h3>{t("Kontodaten")}</h3>
      <div className="ds-actions">
        <button
          type="button"
          className="ds-button ds-button--outline"
          disabled={exportAction.pending}
          onClick={download}
        >
          <Download size={18} aria-hidden />
          {t("Kontodaten als JSON exportieren")}
        </button>
        <button
          type="button"
          className="ds-button ds-button--danger"
          onClick={() => setConfirm(true)}
        >
          <Trash2 size={18} aria-hidden />
          {t("Konto löschen")}
        </button>
      </div>
      {exportAction.error && (
        <p role="alert">{localizedMessage(exportAction.error)}</p>
      )}
      <Dialog
        open={confirm}
        close={() => {
          if (!deleteAction.pending) setConfirm(false);
        }}
        title={t("Konto endgültig löschen")}
      >
        {confirm && (
          <form
            className="profile-form"
            onSubmit={(event) => {
              const value = formValues(event);
              void deleteAction.run(async () => {
                await profileApi.remove(
                  owner,
                  value("password"),
                  value("confirmation"),
                );
                auth.signedOut();
                void navigate("/", {
                  replace: true,
                  state: { accountRemoved: true },
                });
              });
            }}
          >
            <p>
              {t(
                "Wir entfernen deine Kontaktdaten, Beschreibung, Einstellungen und ausgewählten Themen und beenden alle Sitzungen. Historische Spielergebnisse behalten eine anonymisierte Referenz. Diese Aktion lässt sich nicht rückgängig machen.",
              )}
            </p>
            <label>
              {t("Aktuelles Passwort")}
              <input
                required
                type="password"
                name="password"
                autoComplete="current-password"
                maxLength={128}
              />
            </label>
            <label>
              {t("Tippe KONTO LÖSCHEN zur Bestätigung")}
              <input
                required
                name="confirmation"
                autoComplete="off"
                maxLength={15}
              />
            </label>
            {deleteAction.error && (
              <p role="alert">{localizedMessage(deleteAction.error)}</p>
            )}
            <button
              className="ds-button ds-button--danger"
              disabled={deleteAction.pending}
            >
              {t("Konto endgültig löschen")}
            </button>
          </form>
        )}
      </Dialog>
    </section>
  );
}
