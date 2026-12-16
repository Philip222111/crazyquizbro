import { useState } from "react";
import { profileCatalog } from "@mindclash/shared";
import {
  type ShowAction,
  type ShowFrame,
  type ShowSettings,
} from "@mindclash/shared/quizshow";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Layers,
  LockKeyhole,
  Globe2,
  Play,
  Settings2,
  ShieldCheck,
  UserRound,
  Users,
  WandSparkles,
} from "lucide-react";
import { Room, ShareCode } from "../lobby/Room";
import { ShowPlayers } from "./ShowArena";
import { ShowLadder } from "./ShowLadder";
import { Button, Modal } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { categoryName } from "../i18n/categories";
import { useCoreWorlds } from "../app/CoreWorlds";
import { ProfileAvatar } from "../profiles/ProfileArt";

type Act = (action: ShowAction) => Promise<boolean>;

function Settings({
  initial,
  readOnly,
  act,
  busy,
}: {
  initial: ShowSettings;
  readOnly: boolean;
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
        {!readOnly && (
          <Button type="submit" variant="outline" disabled={!dirty}>
            {t("Speichern")}
          </Button>
        )}
      </fieldset>
    </form>
  );
}

export function ShowLobby({
  frame,
  error,
  act,
  busy,
}: {
  frame: ShowFrame;
  error: string;
  act: Act;
  busy: boolean;
}) {
  const { t, locale } = useI18n();
  const own = frame.players.find(({ id }) => id === frame.own)!;
  const [name, setName] = useState(own.name);
  const [avatar, setAvatar] = useState(own.avatar);
  const [dialog, setDialog] = useState<"rules" | "identity">();
  const settings = frame.settings;
  const { label } = useI18n();
  const save: Act = async (value) => {
    const ok = await act(value);
    if (ok) setDialog(undefined);
    return ok;
  };
  return (
    <>
      <Room
        mode="pyramid"
        title={t("Pyramiden-Lobby")}
        own={frame.own}
        capacity={settings.capacity}
        seats={frame.players.map((p) => ({
          ...p,
          host: p.host ?? (frame.host && p.id === frame.own),
          state: t(p.connected ? "Verbunden" : "Offline"),
          active: p.connected,
        }))}
        connected
        rules={
          <>
            <p className="room-access">
              {settings.public ? (
                <Globe2 aria-hidden />
              ) : (
                <LockKeyhole aria-hidden />
              )}
              {t(settings.public ? "Öffentliche Lobby" : "Private Lobby")}
            </p>
            <dl className="room-facts">
              <div>
                <dt>
                  <Layers aria-hidden />
                  {t("Gewinnstufen")}
                </dt>
                <dd>{settings.seconds.length}</dd>
              </div>
              <div>
                <dt>
                  <Users aria-hidden />
                  {t("Maximale Spieleranzahl")}
                </dt>
                <dd>{settings.capacity}</dd>
              </div>
              <div>
                <dt>
                  <WandSparkles aria-hidden />
                  {t("Joker")}
                </dt>
                <dd>{t(settings.jokers ? "Aktiviert" : "Deaktiviert")}</dd>
              </div>
              <div>
                <dt>
                  <ShieldCheck aria-hidden />
                  {t("Sicherheitsstufen")}
                </dt>
                <dd>{settings.safety ? "5 · 10" : t("Deaktiviert")}</dd>
              </div>
              <div>
                <dt>
                  <BookOpen aria-hidden />
                  {t("Wissenswelten")}
                </dt>
                <dd>{settings.roots.length || t("Alle")}</dd>
              </div>
            </dl>
            <Button variant="outline" onClick={() => setDialog("rules")}>
              <Settings2 aria-hidden size={18} />
              {t(frame.host ? "Regeln bearbeiten" : "Regeln anzeigen")}
            </Button>
          </>
        }
        tools={
          <>
            <ShareCode code={frame.code} mode="pyramid" />
            <ShowLadder frame={frame} />
          </>
        }
        roster={<ShowPlayers frame={frame} act={act} busy={busy} />}
        back={
          <Link
            to="/play?modus=pyramid"
            className="ds-button ds-button--outline"
          >
            <ArrowLeft size={18} aria-hidden />
            {t("Zurück")}
          </Link>
        }
        action={
          frame.host ? (
            <Button disabled={busy} onClick={() => void act({ kind: "start" })}>
              <Play size={21} fill="currentColor" aria-hidden />
              {t("Match starten")}
            </Button>
          ) : (
            <p role="status">{t("Warte auf den Start durch den Host.")}</p>
          )
        }
      >
        <Button
          variant="outline"
          onClick={() => {
            setAvatar(own.avatar);
            setName(own.name);
            setDialog("identity");
          }}
        >
          <UserRound aria-hidden size={17} />
          {t("Lobby-Profil")}
        </Button>
      </Room>
      <Modal
        open={!!dialog}
        close={() => setDialog(undefined)}
        title={t(
          dialog === "identity" ? "Lobby-Profil" : "Lobby-Einstellungen",
        )}
      >
        <div className="show-lobby room-editor">
          {dialog === "rules" ? (
            <Settings
              key={JSON.stringify(settings)}
              initial={settings}
              act={save}
              busy={busy || !frame.host}
              readOnly={!frame.host}
            />
          ) : (
            <form
              className="show-identity"
              onSubmit={(event) => {
                event.preventDefault();
                void save({ kind: "identity", name, avatar });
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
                  busy ||
                  !name.trim() ||
                  (own.name === name && own.avatar === avatar)
                }
              >
                {t("Speichern")}
              </Button>
            </form>
          )}
          {error && <p role="alert">{label(error)}</p>}
        </div>
      </Modal>
    </>
  );
}
