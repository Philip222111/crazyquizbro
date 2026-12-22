import { useState } from "react";
import { profileCatalog } from "@mindclash/shared";
import { type ShowAction, type ShowFrame } from "@mindclash/shared/quizshow";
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
import { EditorActions, ShowSettingsForm } from "./ShowSettingsForm";
import "./editor.css";
import { ProfileAvatar } from "../profiles/ProfileArt";

type Act = (action: ShowAction) => Promise<boolean>;

export function ShowLobby({
  account,
  frame,
  error,
  act,
  busy,
}: {
  account: string;
  frame: ShowFrame;
  error: string;
  act: Act;
  busy: boolean;
}) {
  const { t, locale, label } = useI18n();
  const own = frame.players.find(({ id }) => id === frame.own)!;
  const [name, setName] = useState(own.name);
  const [avatar, setAvatar] = useState(own.avatar);
  const [dialog, setDialog] = useState<"rules" | "identity">();
  const settings = frame.settings;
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
        invite={
          frame.host ? { account, id: frame.id, kind: "show" } : undefined
        }
        capacity={settings.capacity}
        seats={frame.players.map((p) => ({
          ...p,
          host: p.host ?? (frame.host && p.id === frame.own),
          state: t(p.connected ? "Verbunden" : "Offline"),
          active: p.connected,
        }))}
        connected
        access={
          <p className="room-access">
            {settings.public ? (
              <Globe2 aria-hidden />
            ) : (
              <LockKeyhole aria-hidden />
            )}
            {t(settings.public ? "Öffentliche Lobby" : "Private Lobby")}
          </p>
        }
        rules={
          <>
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
            <Button
              variant="outline"
              data-sound="menuOpen"
              onClick={() => setDialog("rules")}
            >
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
            data-sound="back"
            to="/play?modus=pyramid"
            className="ds-button ds-button--outline"
          >
            <ArrowLeft size={18} aria-hidden />
            {t("Zurück")}
          </Link>
        }
        action={
          frame.host ? (
            <Button
              disabled={busy}
              data-sound="launch"
              onClick={() => void act({ kind: "start" })}
            >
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
        size={dialog === "rules" ? "wide" : "compact"}
        open={!!dialog}
        close={() => setDialog(undefined)}
        title={t(
          dialog === "identity" ? "Lobby-Profil" : "Lobby-Einstellungen",
        )}
      >
        <div className="room-editor">
          {dialog === "rules" ? (
            <ShowSettingsForm
              key={JSON.stringify(settings)}
              initial={settings}
              save={(settings) => void save({ kind: "settings", settings })}
              error={error ? label(error) : ""}
              occupied={frame.players.length}
              close={() => setDialog(undefined)}
              busy={busy}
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
              <div className="editor-scroll ds-dialog-scroll identity-fields">
                <ProfileAvatar avatar={avatar} size={78} />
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
              </div>
              {error && <p role="alert">{label(error)}</p>}
              <EditorActions
                close={() => setDialog(undefined)}
                disabled={
                  busy ||
                  !name.trim() ||
                  (own.name === name && own.avatar === avatar)
                }
              />
            </form>
          )}
        </div>
      </Modal>
    </>
  );
}
