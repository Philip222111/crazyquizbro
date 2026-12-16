import { useState } from "react";
import { profileCatalog } from "@mindclash/shared";
import {
  type ShowAction,
  type ShowFrame,
  type ShowSettings,
} from "@mindclash/shared/quizshow";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { categoryName } from "../i18n/categories";
import { useCoreWorlds } from "../app/CoreWorlds";
import { ProfileAvatar } from "../profiles/ProfileArt";

type Act = (action: ShowAction) => Promise<boolean>;

function Settings({
  initial,
  act,
  busy,
}: {
  initial: ShowSettings;
  act: Act;
  busy: boolean;
}) {
  const { t } = useI18n();
  const worlds = useCoreWorlds();
  const [settings, setSettings] = useState(initial);
  const toggles = [
    ["public", "Öffentliche Lobby"],
    ["jokers", "Joker"],
    ["safety", "Sicherheitsstufen"],
    ["music", "Musik"],
    ["effects", "Soundeffekte"],
  ] as const;
  const dirty = JSON.stringify(settings) !== JSON.stringify(initial);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void act({ kind: "settings", settings });
      }}
    >
      <fieldset className="show-settings" disabled={busy}>
        <legend>{t("Lobby-Einstellungen")}</legend>
        <label>
          {t("Maximale Spieleranzahl")}
          <input
            type="number"
            min={1}
            max={10}
            required
            value={settings.capacity || ""}
            onChange={(event) =>
              setSettings({ ...settings, capacity: Number(event.target.value) })
            }
          />
        </label>
        <div className="show-toggles">
          {toggles.map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(event) =>
                  setSettings({ ...settings, [key]: event.target.checked })
                }
              />
              {t(label)}
            </label>
          ))}
        </div>
        <details>
          <summary>{t("Wissenswelten")}</summary>
          {worlds.failed ? (
            <Button variant="outline" onClick={worlds.reload}>
              {t("Erneut laden")}
            </Button>
          ) : worlds.nodes ? (
            <div className="show-toggles">
              {worlds.nodes.map(({ id, name }) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={settings.roots.includes(id)}
                    disabled={
                      settings.roots.length >= 12 &&
                      !settings.roots.includes(id)
                    }
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        roots: event.target.checked
                          ? [...settings.roots, id]
                          : settings.roots.filter((value) => value !== id),
                      })
                    }
                  />
                  {name}
                </label>
              ))}
            </div>
          ) : (
            <p>{t("Wird geladen …")}</p>
          )}
        </details>
        <details>
          <summary>{t("Zeitlimits pro Stufe")}</summary>
          <p>{t("0 Sekunden schaltet den Timer für diese Stufe aus.")}</p>
          <Button
            variant="ghost"
            onClick={() =>
              setSettings({
                ...settings,
                seconds: settings.seconds.map(() => 0),
              })
            }
          >
            {t("Alle Timer ausschalten")}
          </Button>
          <div className="show-timings">
            {settings.seconds.map((seconds, index) => (
              <label key={index}>
                {t("Stufe {level}", { level: index + 1 })}
                <input
                  type="number"
                  min={0}
                  max={180}
                  required
                  value={seconds}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      seconds: settings.seconds.map((value, position) =>
                        position === index ? Number(event.target.value) : value,
                      ),
                    })
                  }
                />
              </label>
            ))}
          </div>
        </details>
        <Button type="submit" variant="outline" disabled={!dirty}>
          {t("Speichern")}
        </Button>
      </fieldset>
    </form>
  );
}

export function ShowLobby({
  frame,
  act,
  busy,
}: {
  frame: ShowFrame;
  act: Act;
  busy: boolean;
}) {
  const { t, locale } = useI18n();
  const own = frame.players.find(({ id }) => id === frame.own)!;
  const [name, setName] = useState(own.name);
  const [avatar, setAvatar] = useState(own.avatar);
  const [copy, setCopy] = useState<"done" | "error">();
  return (
    <section className="show-panel show-lobby">
      <h1>{t("Pyramiden-Lobby")}</h1>
      <div className="show-lobby-code">
        <div>
          {t("Lobby-Code")} <strong>{frame.code}</strong>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const invite = new URL(
              "/play?modus=pyramid&code=" + frame.code,
              location.origin,
            );
            void navigator.clipboard?.writeText(invite.href).then(
              () => setCopy("done"),
              () => setCopy("error"),
            );
            if (!navigator.clipboard) setCopy("error");
          }}
        >
          {t("Link kopieren")}
        </Button>
      </div>
      {copy && (
        <p role="status">
          {t(
            copy === "done"
              ? "Einladungslink kopiert."
              : "Teile den Lobby-Code mit deinen Mitspielern.",
          )}
        </p>
      )}
      <form
        className="show-identity"
        onSubmit={(event) => {
          event.preventDefault();
          void act({ kind: "identity", name, avatar });
        }}
      >
        <ProfileAvatar avatar={avatar} size={48} />
        <label>
          {t("Anzeigename")}
          <input
            required
            minLength={1}
            maxLength={32}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label>
          {t("Avatar")}
          <select
            value={avatar}
            onChange={(event) => setAvatar(event.target.value)}
          >
            {profileCatalog.map(([id]) => (
              <option key={id} value={id}>
                {categoryName(id, locale, id)}
              </option>
            ))}
          </select>
        </label>
        <Button
          type="submit"
          variant="outline"
          disabled={
            busy || !name.trim() || (own.name === name && own.avatar === avatar)
          }
        >
          {t("Speichern")}
        </Button>
      </form>
      {frame.host ? (
        <>
          <Settings
            key={JSON.stringify(frame.settings)}
            initial={frame.settings}
            act={act}
            busy={busy}
          />
          <Button disabled={busy} onClick={() => void act({ kind: "start" })}>
            {t("Match starten")}
          </Button>
        </>
      ) : (
        <p role="status">{t("Warte auf den Start durch den Host.")}</p>
      )}
    </section>
  );
}
