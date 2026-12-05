import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import {
  playerLimits,
  profileAccents,
  profileCatalog,
  profileDefaults,
  type OwnProfile,
  type ProfileAccent,
} from "@mindclash/shared";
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
  const player = usePlayer();
  const [draft, setDraft] = useState(profile.edit);
  const [interests, setInterests] = useState(profile.knowledge.interests);
  const [revision, setRevision] = useState(profile.revision);
  const [baseline, setBaseline] = useState(() =>
    JSON.stringify([profile.edit, profile.knowledge.interests]),
  );
  const [picker, setPicker] = useState<"avatar" | "banner" | null>("avatar");
  const [group, setGroup] = useState("");
  const [saved, setSaved] = useState(false);
  const action = useAuthAction();
  const dirty = baseline !== JSON.stringify([draft, interests]);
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
    <Card className="profile-editor">
      <h2>Profil bearbeiten</h2>
      <div className="profile-editor-preview" aria-label="Profilvorschau">
        <ProfileBanner banner={draft.banner ?? profileDefaults.banner} />
        <PlayerIdentityCard
          player={{
            ...profile,
            ...draft,
            avatar: draft.avatar ?? profileDefaults.avatar,
          }}
        />
      </div>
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
            setBaseline(JSON.stringify([next.edit, next.knowledge.interests]));
            setRevision(next.revision);
            setDraft(next.edit);
            setInterests(next.knowledge.interests);
            setSaved(true);
          });
        }}
      >
        <label>
          Anzeigename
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
          Kurzbeschreibung
          <textarea
            maxLength={playerLimits.bio}
            rows={4}
            value={draft.bio}
            aria-describedby="profile-bio-length"
            onChange={(event) =>
              setDraft({ ...draft, bio: event.target.value })
            }
          />
        </label>
        <small id="profile-bio-length">
          {draft.bio.length} / {playerLimits.bio} Zeichen
        </small>
        <label>
          Profil-Akzentfarbe
          <select
            value={draft.accent}
            onChange={(event) =>
              setDraft({
                ...draft,
                accent: event.target.value as ProfileAccent,
              })
            }
          >
            {Object.entries(profileAccents).map(([id, [name]]) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="profile-fieldset">
          <legend>Profilgestaltung</legend>
          <div className="ds-actions">
            <button
              type="button"
              className="ds-button ds-button--outline"
              aria-pressed={picker === "avatar"}
              onClick={() => setPicker("avatar")}
            >
              Avatare
            </button>
            <button
              type="button"
              className="ds-button ds-button--outline"
              aria-pressed={picker === "banner"}
              onClick={() => setPicker("banner")}
            >
              Banner
            </button>
          </div>
          {picker && (
            <>
              <label>
                Kataloggruppe
                <select
                  value={group}
                  onChange={(event) => setGroup(event.target.value)}
                >
                  <option value="">Alle Gruppen</option>
                  <option value="entdecken">Entdecken</option>
                  <option value="kultur">Kultur</option>
                  <option value="forschung">Forschung</option>
                  <option value="wettbewerb">Wettbewerb</option>
                </select>
              </label>
              <div
                className={
                  picker === "banner"
                    ? "cosmetic-grid cosmetic-banners"
                    : "cosmetic-grid"
                }
              >
                {profileCatalog
                  .filter((entry) => !group || group === entry[3])
                  .map(([id, avatar, banner]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={draft[picker] === id}
                      onClick={() => setDraft({ ...draft, [picker]: id })}
                    >
                      {picker === "avatar" ? (
                        <ProfileAvatar avatar={id} size={68} />
                      ) : (
                        <ProfileBanner banner={id} />
                      )}
                      <span>{picker === "avatar" ? avatar : banner}</span>
                    </button>
                  ))}
              </div>
              <button
                type="button"
                className="ds-button ds-button--outline"
                onClick={() => setDraft({ ...draft, [picker]: null })}
              >
                {picker === "avatar"
                  ? "Standardavatar verwenden"
                  : "Standardbanner verwenden"}
              </button>
            </>
          )}
        </fieldset>
        <TopicPicker
          title="Wissenspass"
          selected={interests}
          limit={playerLimits.interests}
          change={setInterests}
        />
        {revision !== profile.revision && (
          <p role="status">
            Auf einem anderen Gerät wurden Änderungen gespeichert. Du kannst den
            aktuellen Stand übernehmen.
          </p>
        )}
        {saved && !dirty && <p role="status">Dein Profil wurde gespeichert.</p>}
        {action.error && <p role="alert">{action.error}</p>}
        <div className="ds-actions">
          <button
            type="submit"
            className="ds-button ds-button--primary"
            disabled={!dirty || player.busy || revision !== profile.revision}
          >
            Profil speichern
          </button>
          {revision !== profile.revision && (
            <button
              type="button"
              className="ds-button ds-button--outline"
              onClick={() => {
                setDraft(profile.edit);
                setInterests(profile.knowledge.interests);
                setRevision(profile.revision);
                setBaseline(
                  JSON.stringify([profile.edit, profile.knowledge.interests]),
                );
                setSaved(false);
              }}
            >
              Aktuellen Stand übernehmen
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
            {dirty ? "Änderungen verwerfen" : "Bearbeitung schliessen"}
          </button>
        </div>
      </form>
      <Dialog
        open={blocker.state === "blocked"}
        close={() => {
          if (blocker.state === "blocked") blocker.reset();
        }}
        title="Ungespeicherte Profiländerungen"
      >
        <p>
          Wenn du die Seite verlässt, gehen deine ungespeicherten Änderungen
          verloren.
        </p>
        <div className="ds-actions">
          <button
            className="ds-button ds-button--outline"
            onClick={() => {
              if (blocker.state === "blocked") blocker.reset();
            }}
          >
            Weiter bearbeiten
          </button>
          <button
            className="ds-button ds-button--primary"
            onClick={() => {
              if (blocker.state === "blocked") blocker.proceed();
            }}
          >
            Verwerfen und Seite verlassen
          </button>
        </div>
      </Dialog>
    </Card>
  );
}
