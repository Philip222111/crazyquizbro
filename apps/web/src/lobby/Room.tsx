import { useRef, useState, type ReactNode } from "react";
import {
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Crown,
  Link2,
  Share2,
  UsersRound,
  UserPlus,
} from "lucide-react";
import { selectedVariant, type Outfit } from "@mindclash/shared/game";
import { Button, IconButton, Modal } from "../components/ui";
import { Pilot } from "../app/Pilot";
import { ProfileAvatar } from "../profiles/ProfileArt";
import { useI18n } from "../i18n/LanguageProvider";
import { LobbyArt } from "./Entry";
import { InviteFriends, type InvitationTarget } from "./InviteFriends";
import "./room.css";

export type Seat = {
  id: string;
  name: string;
  avatar: string;
  outfit?: Outfit;
  host?: boolean;
  state: string;
  active: boolean;
  team?: string;
};

export function Room({
  mode,
  title,
  seats,
  own,
  capacity,
  access,
  rules,
  tools,
  invite,
  children,
  roster,
  action,
  back,
  connected = false,
  count = seats.length,
}: {
  mode: "unranked" | "ranked" | "pyramid";
  title: string;
  seats: Seat[];
  own: string;
  capacity: number;
  access?: ReactNode;
  rules: ReactNode;
  tools: ReactNode;
  invite?: InvitationTarget;
  children?: ReactNode;
  roster: ReactNode;
  action: ReactNode;
  back: ReactNode;
  connected?: boolean;
  count?: number;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const canInvite = invite && count < capacity;
  const showTools = Boolean(canInvite || tools);
  const rulesPanel = useRef<HTMLElement>(null);
  const total = connected ? count : capacity;
  const ready = seats.filter((p) => p.active).length;
  return (
    <section className="game-room" data-room={mode} data-tools={showTools}>
      <aside className="room-side room-rules" ref={rulesPanel} tabIndex={-1}>
        <LobbyArt mode={mode} />
        <h1>{title}</h1>
        {rules}
      </aside>
      <section className="room-stage" aria-label={t("Teilnehmer")}>
        {access}
        <div className="room-counter">
          <span>
            {t("{count} von {capacity} Spielern", { count, capacity })}
          </span>
          <Button
            variant="outline"
            data-sound="menuOpen"
            onClick={() => setOpen(true)}
          >
            <UsersRound size={19} aria-hidden />
            {t("Teilnehmer")}
          </Button>
          {!connected && (
            <Button
              className="room-rules-link"
              variant="outline"
              onClick={() => {
                rulesPanel.current?.focus({ preventScroll: true });
                rulesPanel.current?.scrollIntoView({ block: "start" });
              }}
            >
              {t("Regeln anzeigen")}
            </Button>
          )}
          {children}
        </div>
        <ul
          className="room-seats"
          data-size={
            seats.length > 6 ? "large" : seats.length > 3 ? "medium" : "small"
          }
        >
          {seats.map((p) => {
            const suit = selectedVariant(p.outfit ?? {}, "suit");
            return (
              <li
                key={p.id}
                className="room-seat"
                data-suit={suit}
                data-self={p.id === own}
                data-team={p.team}
              >
                <div className="room-pilot">
                  {p.host && (
                    <Crown className="room-crown" size={42} aria-hidden />
                  )}
                  <Pilot suit={suit} outfit={p.outfit} />
                </div>
                <div className="room-identity">
                  <strong>
                    <ProfileAvatar avatar={p.avatar} size={32} />
                    <span>{p.name}</span>
                  </strong>
                  <div className="room-tags">
                    {p.id === own && <span>{t("Du")}</span>}
                    {p.team && (
                      <span>{t("Team {team}", { team: p.team })}</span>
                    )}
                    {p.host && (
                      <span className="room-host">{t("Gastgeber")}</span>
                    )}
                    <span data-active={p.active}>
                      {p.active && <Check size={16} aria-hidden />}
                      {p.state}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
          {canInvite && count === 1 && (
            <li className="room-seat">
              <button
                type="button"
                className="room-open-seat"
                data-sound="menuOpen"
                onClick={() => setInviting(true)}
              >
                <span className="room-pilot">
                  <span className="pilot">
                    <svg viewBox="0 0 140 180" aria-hidden="true">
                      <path
                        d="M 12 169 L 12 141 Q 12 99 45 91 A 47 47 0 1 1 95 91 Q 128 99 128 141 L 128 169 Q 70 179 12 169 Z"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeDasharray="6 5"
                      />
                      <path
                        d="M 53 52 H 87 M 70 35 V 69"
                        stroke="#fff"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
                <strong>{t("Freund einladen")}</strong>
              </button>
            </li>
          )}
        </ul>
      </section>
      {showTools && (
        <aside className="room-side room-share">
          {canInvite && (
            <Button
              variant={mode === "unranked" ? "primary" : "outline"}
              className="room-invite-button"
              data-sound="menuOpen"
              onClick={() => setInviting(true)}
            >
              <UserPlus size={19} aria-hidden /> {t("Freunde einladen")}
            </Button>
          )}
          {tools}
        </aside>
      )}
      <footer className="room-actions">
        {back}
        <strong data-complete={ready === total} role="status">
          {ready === total ? (
            <CheckCircle2 size={22} aria-hidden />
          ) : (
            <Clock3 size={22} aria-hidden />
          )}
          {t(
            connected
              ? "{count} von {total} verbunden"
              : "{count} von {total} bereit",
            { count: ready, total },
          )}
        </strong>
        <div>{action}</div>
      </footer>
      {invite && canInvite && (
        <Modal
          size="standard"
          open={inviting}
          close={() => setInviting(false)}
          title={t("Freunde einladen")}
        >
          {inviting && (
            <InviteFriends
              key={invite.id + count}
              target={invite}
              occupied={count}
              capacity={capacity}
            />
          )}
        </Modal>
      )}
      <Modal open={open} close={() => setOpen(false)} title={t("Teilnehmer")}>
        {open && roster}
      </Modal>
    </section>
  );
}

export function ShareCode({
  code,
  mode,
}: {
  code: string;
  mode: "pyramid" | "unranked";
}) {
  const { t } = useI18n();
  const [result, setResult] = useState<"link" | "code">();
  const [fallback, setFallback] = useState("");
  const url = new URL("/play", location.origin);
  url.searchParams.set("modus", mode);
  url.searchParams.set("code", code);
  async function share(kind: "code" | "link" | "share") {
    const text = kind === "code" ? code : url.href;
    setResult(undefined);
    setFallback("");
    try {
      if (kind === "share")
        await navigator.share({ title: "MINDCLASH", url: text });
      else {
        await navigator.clipboard.writeText(text);
        setResult(kind);
      }
    } catch (error) {
      if (
        kind !== "share" ||
        !(error instanceof DOMException && error.name === "AbortError")
      )
        setFallback(text);
    }
  }
  return (
    <div className="room-code">
      <h2>{t("Lobby-Code")}</h2>
      <div className="room-digits">
        <strong dir="ltr">{code}</strong>
        <IconButton
          label={t("Code kopieren")}
          variant="ghost"
          onClick={() => void share("code")}
        >
          <Copy size={20} />
        </IconButton>
      </div>
      <Button
        variant="ghost"
        className="ds-button--sm"
        onClick={() => void share("link")}
      >
        <Link2 size={19} aria-hidden />
        {t("Link kopieren")}
      </Button>
      {typeof navigator.share === "function" && (
        <Button variant="outline" onClick={() => void share("share")}>
          <Share2 size={18} aria-hidden />
          {t("Einladungslink teilen")}
        </Button>
      )}
      {result && (
        <p role="status">
          {t(result === "code" ? "Code kopiert." : "Einladungslink kopiert.")}
        </p>
      )}
      {fallback && (
        <label className="manual-invite" role="status">
          {fallback === code
            ? t("Lobby-Code")
            : t("Link zum manuellen Kopieren")}
          <input
            readOnly
            value={fallback}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </div>
  );
}
