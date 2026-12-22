import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ellipsis, Search, Send, Swords, UserPlus } from "lucide-react";
import type {
  CoreFriend,
  CorePlayer,
  CoreSocial,
} from "@mindclash/shared/game";
import { useAuthAction } from "../auth/AuthFields";
import { Button, Dialog, IconButton } from "../components/ui";
import { worldTheme } from "../design-system/themes";
import { useI18n } from "../i18n/LanguageProvider";
import { ReportProfile } from "../profiles/ReportProfile";
import { useRead } from "./useRead";
import { coreApi } from "./core-api";
import { usePlayer } from "../profiles/PlayerProvider";
import { ProfileAvatar } from "../profiles/ProfileArt";
import { Pilot } from "./Pilot";
import { OpenTriviaCredit } from "./QuestionLanguage";

// WebKit may leave focus on the previous field after a pointer click.
// Dialog records the focused opener before calling showModal().
export function openFriendDialog(setOpen: (open: boolean) => void) {
  return (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true });
    setOpen(true);
  };
}

export function Identity({ player }: { player: CoreFriend }) {
  const avatar = player.details?.avatar;
  const { icon: Glyph, primary, accent } = worldTheme(avatar ?? "weltraum");
  const name = (
    <>
      <strong>{player.displayName}</strong>
      <span>@{player.username}</span>
    </>
  );
  return (
    <div className="friend-identity">
      <span
        className="friend-avatar"
        aria-hidden="true"
        style={{ "--tone": primary, "--rim": accent } as CSSProperties}
      >
        {!avatar ? (
          Array.from(player.displayName)[0]?.toUpperCase()
        ) : avatar === "weltraum" ? (
          <Pilot suit={0} focus="helmet" />
        ) : (
          <Glyph size={34} strokeWidth={1.65} />
        )}
      </span>
      {avatar ? (
        <Link to={"/profile/" + encodeURIComponent(player.username)}>
          {name}
        </Link>
      ) : (
        <div>{name}</div>
      )}
    </div>
  );
}

export function PlayerSearch({
  term,
  update,
  submit,
  valid,
  close,
}: {
  term: string;
  update: (value: string) => void;
  submit: () => void;
  valid?: boolean;
  close?: () => void;
}) {
  const { t } = useI18n();
  return (
    <form
      className="friend-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      {!close && (
        <IconButton type="submit" variant="ghost" label={t("Suchen")}>
          <Search size={21} aria-hidden="true" />
        </IconButton>
      )}
      <label>
        <span className={close ? undefined : "sr-only"}>
          {close ? t("Benutzername") : t("Spieler suchen")}
        </span>
        {close && <Search size={18} aria-hidden />}
        <input
          className={close ? "ds-input" : undefined}
          type="search"
          maxLength={80}
          value={term}
          placeholder={t("Nach Benutzername suchen …")}
          onChange={(event) => update(event.target.value)}
        />
      </label>
      {close && (
        <div className="friend-confirm">
          <Button data-sound="menuClose" variant="outline" onClick={close}>
            {t("Abbrechen")}
          </Button>
          <Button type="submit" disabled={!valid}>
            <Search size={17} aria-hidden />
            {t("Suchen")}
          </Button>
        </div>
      )}
    </form>
  );
}

export function AddFriend({
  account,
  social,
  initial,
  close,
  refresh,
  done,
}: {
  account: string;
  social: CoreSocial;
  initial: string;
  close: () => void;
  refresh: () => void;
  done: () => void;
}) {
  const { t, label } = useI18n();
  const [term, setTerm] = useState(initial);
  const clean = term.trim();
  const valid = clean.replace(/^@/, "").length >= 2;
  const [query, setQuery] = useState(valid ? clean : "");
  const search = useRead(
    (signal) => coreApi.search(account, query, signal),
    query ? account + ":" + query : "",
  );
  const action = useAuthAction();
  const known = [...social.friends, ...social.incoming, ...social.outgoing];
  const results = clean === query && valid;
  return (
    <div className="friend-dialog">
      <PlayerSearch
        valid={valid}
        close={close}
        term={term}
        update={setTerm}
        submit={() => {
          if (!valid) return;
          if (query === clean) search.reload();
          else setQuery(clean);
        }}
      />
      <p>
        {!valid && t("Mindestens zwei Zeichen eingeben.") + " "}
        {t(
          "@Name sucht den genauen Benutzernamen. Ohne @ findest du auch öffentliche Profile mit diesem Namensanfang.",
        )}
      </p>
      {results && search.value?.length === 20 && (
        <p role="status">
          {t("Bis zu 20 Treffer. Gib weitere Buchstaben ein.")}
        </p>
      )}
      {results &&
        (search.error ? (
          <p role="alert">{label(search.error)}</p>
        ) : !search.value ? (
          <p role="status">{t("Wird geladen …")}</p>
        ) : !search.value.length ? (
          <p role="status">
            {t("Keine Treffer für „{name}“.", { name: query })}
          </p>
        ) : (
          <ul aria-label={t("Suchresultate")}>
            {search.value.map((item) => (
              <li key={item.id} className="friend-line">
                <Identity player={item} />
                {known.some((p) => p.id === item.id) ? (
                  <span>
                    {social.friends.some((p) => p.id === item.id)
                      ? t("Freunde")
                      : t("Ausstehend")}
                  </span>
                ) : (
                  <Button
                    variant="outline"
                    disabled={action.pending}
                    onClick={() =>
                      void action.run(async () => {
                        await coreApi.social(
                          account,
                          item.id,
                          "request",
                          new AbortController().signal,
                        );
                        done();
                      })
                    }
                  >
                    <UserPlus size={18} aria-hidden="true" />
                    {t("Freundschaft anfragen")}
                  </Button>
                )}
                <More
                  player={item}
                  blocked={() => search.reload()}
                  account={account}
                  refresh={refresh}
                />
              </li>
            ))}
          </ul>
        ))}
      {action.error && <p role="alert">{action.error}</p>}
    </div>
  );
}

export function More({
  player,
  account,
  refresh,
  remove = false,
  blocked,
}: {
  player: CorePlayer;
  account: string;
  refresh: () => void;
  remove?: boolean;
  blocked?: () => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const action = useAuthAction();
  function change(kind: "block" | "remove") {
    void action.run(async () => {
      await coreApi.social(
        account,
        player.id,
        kind,
        new AbortController().signal,
      );
      setOpen(false);
      blocked?.();
      refresh();
    });
  }
  return (
    <>
      <IconButton
        variant="ghost"
        className="friend-more"
        label={t("Weitere Aktionen für {name}", { name: player.displayName })}
        data-sound="menuOpen"
        onClick={openFriendDialog(setOpen)}
      >
        <Ellipsis size={26} aria-hidden="true" />
      </IconButton>
      <Dialog
        open={open}
        close={() => {
          if (!action.pending) setOpen(false);
        }}
        title={player.displayName}
      >
        {open && (
          <div className="friend-dialog">
            <ReportProfile id={player.id} social />
            {remove && (
              <Button
                variant="outline"
                disabled={action.pending}
                onClick={() => change("remove")}
              >
                {t("Freundschaft entfernen")}
              </Button>
            )}
            <Button
              variant="danger"
              disabled={action.pending}
              onClick={() => change("block")}
            >
              {t("Blockieren")}
            </Button>
            {action.error && <p role="alert">{action.error}</p>}
          </div>
        )}
      </Dialog>
    </>
  );
}

export function Challenge({
  account,
  player,
  disabled,
}: {
  account: string;
  player: CoreFriend;
  disabled: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const action = useAuthAction();
  function close() {
    if (!action.pending) setOpen(false);
  }
  return (
    <>
      <Button
        variant="outline"
        className="friend-challenge ds-button--sm"
        disabled={disabled}
        data-sound="menuOpen"
        onClick={openFriendDialog(setOpen)}
      >
        <Swords size={17} aria-hidden />
        {t("Herausfordern")}
      </Button>
      <Dialog
        open={open}
        title={t("{name} herausfordern", { name: player.displayName })}
        close={close}
      >
        {open && (
          <ChallengeForm
            account={account}
            player={player}
            action={action}
            close={close}
            disabled={disabled}
          />
        )}
      </Dialog>
    </>
  );
}
function ChallengeForm({
  account,
  player,
  action,
  close,
  disabled,
}: {
  account: string;
  player: CorePlayer;
  action: ReturnType<typeof useAuthAction>;
  close: () => void;
  disabled: boolean;
}) {
  const { t, locale: language, busy: languageBusy } = useI18n();
  const navigate = useNavigate();
  const { profile } = usePlayer();
  const request = useRef<{ language: string; id: string } | null>(null);
  return (
    <div className="friend-dialog">
      <div className="friend-matchup">
        {profile && (
          <>
            <div>
              <ProfileAvatar avatar={profile.avatar} size={70} />
              <strong>{profile.displayName}</strong>
            </div>
            <Swords size={28} aria-hidden />
          </>
        )}
        <Identity player={player} />
      </div>
      <p>{t("Privates Duell · 10 Fragen ohne Rangwertung")}</p>
      {language === "en" && <OpenTriviaCredit />}
      <div className="friend-confirm">
        <Button
          data-sound="menuClose"
          variant="outline"
          onClick={close}
          disabled={action.pending}
        >
          {t("Abbrechen")}
        </Button>
        <Button
          className="friend-add"
          loading={action.pending}
          disabled={disabled || languageBusy}
          onClick={() =>
            void action.run(async () => {
              if (request.current?.language !== language)
                request.current = { language, id: crypto.randomUUID() };
              const { matchId } = await coreApi.createLobby(
                account,
                2,
                request.current.id,
                new AbortController().signal,
                "UNRANKED",
                language,
                player.id,
              );
              void navigate("/match/" + matchId);
            })
          }
        >
          <Send size={18} aria-hidden="true" />
          {t("Einladung senden")}
        </Button>
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </div>
  );
}
