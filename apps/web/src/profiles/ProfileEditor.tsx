import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import {
  playerLimits,
  profileCatalog,
  profileDefaults,
  profileAccents,
  type ProfileAccent,
  type OwnProfile,
} from "@mindclash/shared";
import { Check, CircleCheck, Image, RotateCcw, UserRound } from "lucide-react";
import { Card, Dialog } from "../components/ui";
import { useAuthAction } from "../auth/AuthFields";
import { ProfileAvatar, ProfileBanner, PlayerIdentityCard } from "./ProfileArt";
import { TopicPicker } from "./TopicPicker";
import { usePlayer } from "./PlayerProvider";

export function ProfileEditor({
  profile,
  close,
}: {
  profile: OwnProfile;
  close: () => void;
}) {
  const { label: localizedMessage, t } = useI18n();
  const player = usePlayer();
  const [draft, setDraft] = useState(profile.edit);
  const [interests, setInterests] = useState(profile.knowledge.interests);
  const [revision, setRevision] = useState(profile.revision);
  const [baseline, setBaseline] = useState(() => JSON.stringify(profile.edit));
  const [picker, setPicker] = useState<"avatar" | "banner" | null>("avatar");
  const [saved, setSaved] = useState(false);
  const action = useAuthAction();
  const dirty =
    baseline !== JSON.stringify(draft) ||
    JSON.stringify(interests) !== JSON.stringify(profile.knowledge.interests);
  const discarding = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !discarding.current &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search),
  );
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <div className="profile-editor">
      <form
        className="profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          void action.run(async () => {
            const next = await player.save({
              revision,
              edit: draft,
              knowledge: { interests },
            });
            setBaseline(JSON.stringify(next.edit));
            setRevision(next.revision);
            setDraft(next.edit);
            setInterests(next.knowledge.interests);
            setSaved(true);
          });
        }}
      >
        <Card className="profile-fields">
          <div
            className="profile-editor-preview"
            aria-label={t("Profilvorschau")}
          >
            <ProfileBanner banner={draft.banner ?? profileDefaults.banner} />
            <PlayerIdentityCard
              player={{
                ...profile,
                ...draft,
                avatar: draft.avatar ?? profileDefaults.avatar,
              }}
            />
          </div>
          <label>
            {t("Anzeigename")}
            <input
              required
              minLength={2}
              maxLength={playerLimits.displayName}
              value={draft.displayName}
              onChange={(event) =>
                setDraft({ ...draft, displayName: event.target.value })
              }
            />
          </label>
          <label>
            <span className="profile-length">
              {t("Kurzbeschreibung")}{" "}
              <small id="profile-bio-length">
                {draft.bio.length} / {playerLimits.bio} {t("Zeichen")}
              </small>
            </span>
            <textarea
              maxLength={playerLimits.bio}
              placeholder={t("Erzähl etwas über dich …")}
              rows={2}
              value={draft.bio}
              aria-describedby="profile-bio-length"
              onChange={(event) =>
                setDraft({ ...draft, bio: event.target.value })
              }
            />
          </label>

          <label>
            {t("Profil-Akzentfarbe")}
            <select
              value={draft.accent}
              onChange={(e) =>
                setDraft({ ...draft, accent: e.target.value as ProfileAccent })
              }
            >
              {Object.entries(profileAccents).map(([id, [name]]) => (
                <option key={id} value={id}>
                  {t(name)}
                </option>
              ))}
            </select>
          </label>
          <TopicPicker
            title={t("Persönliche Wissensinteressen")}
            limit={playerLimits.interests}
            selected={interests}
            change={setInterests}
          />
        </Card>
        <Card className="profile-cosmetics">
          <fieldset className="profile-fieldset">
            <legend className="profile-sr">{t("Profilgestaltung")}</legend>
            <div className="ds-actions">
              <h2>{t("Profilgestaltung")}</h2>
              <button
                type="button"
                className="ds-button ds-button--outline ds-button--sm"
                aria-pressed={picker === "avatar"}
                onClick={() => setPicker("avatar")}
              >
                <UserRound size={16} aria-hidden />
                {t("Avatare")}
              </button>
              <button
                type="button"
                className="ds-button ds-button--outline ds-button--sm"
                aria-pressed={picker === "banner"}
                onClick={() => setPicker("banner")}
              >
                <Image size={16} aria-hidden />
                {t("Banner")}
              </button>
            </div>
            {picker && (
              <>
                <div
                  className={
                    picker === "banner"
                      ? "cosmetic-grid cosmetic-banners"
                      : "cosmetic-grid"
                  }
                >
                  {profileCatalog.map(([id, avatar, banner]) => (
                    <button
                      key={id}
                      title={t(picker === "avatar" ? avatar : banner)}
                      type="button"
                      aria-pressed={draft[picker] === id}
                      onClick={() => setDraft({ ...draft, [picker]: id })}
                    >
                      {picker === "avatar" ? (
                        <ProfileAvatar avatar={id} size={68} />
                      ) : (
                        <ProfileBanner banner={id} />
                      )}
                      {draft[picker] === id && (
                        <Check className="profile-tick" size={23} aria-hidden />
                      )}
                      <span
                        className={
                          picker === "avatar" ? "profile-sr" : undefined
                        }
                      >
                        {t(picker === "avatar" ? avatar : banner)}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="profile-picked">
                  {profileCatalog.map(([id, avatar, banner]) =>
                    draft[picker] === id ? (
                      <span key={id}>
                        <CircleCheck size={18} aria-hidden />
                        {t(picker === "avatar" ? avatar : banner)}
                      </span>
                    ) : null,
                  )}
                  <button
                    type="button"
                    className="ds-button ds-button--ghost ds-button--sm"
                    onClick={() => setDraft({ ...draft, [picker]: null })}
                  >
                    <RotateCcw size={16} aria-hidden />
                    {picker === "avatar"
                      ? t("Standardavatar verwenden")
                      : t("Standardbanner verwenden")}
                  </button>
                </div>
              </>
            )}
          </fieldset>
        </Card>
        {revision !== profile.revision && (
          <p role="status">
            {t(
              "Auf einem anderen Gerät wurden Änderungen gespeichert. Du kannst den aktuellen Stand übernehmen.",
            )}
          </p>
        )}
        {saved && !dirty && (
          <p role="status">{t("Dein Profil wurde gespeichert.")}</p>
        )}
        {action.error && <p role="alert">{localizedMessage(action.error)}</p>}
        <div className="ds-actions">
          <button
            type="submit"
            className="ds-button ds-button--primary"
            disabled={!dirty || player.busy || revision !== profile.revision}
          >
            <Check size={18} aria-hidden />
            {t("Profil speichern")}
          </button>
          {revision !== profile.revision && (
            <button
              type="button"
              className="ds-button ds-button--outline"
              onClick={() => {
                setDraft(profile.edit);
                setInterests(profile.knowledge.interests);
                setRevision(profile.revision);
                setBaseline(JSON.stringify(profile.edit));
                setSaved(false);
              }}
            >
              {t("Aktuellen Stand übernehmen")}
            </button>
          )}
          <button
            type="button"
            className="ds-button ds-button--outline"
            disabled={action.pending}
            onClick={() => {
              discarding.current = true;
              close();
            }}
          >
            {dirty ? t("Änderungen verwerfen") : t("Bearbeitung schliessen")}
          </button>
        </div>
      </form>
      <Dialog
        open={blocker.state === "blocked"}
        close={() => {
          if (blocker.state === "blocked") blocker.reset();
        }}
        title={t("Ungespeicherte Profiländerungen")}
      >
        <p>
          {t(
            "Wenn du die Seite verlässt, gehen deine ungespeicherten Änderungen verloren.",
          )}
        </p>
        <div className="ds-actions">
          <button
            className="ds-button ds-button--outline"
            onClick={() => {
              if (blocker.state === "blocked") blocker.reset();
            }}
          >
            {t("Weiter bearbeiten")}
          </button>
          <button
            className="ds-button ds-button--danger"
            onClick={() => {
              if (blocker.state === "blocked") blocker.proceed();
            }}
          >
            {t("Verwerfen und Seite verlassen")}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
