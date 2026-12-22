import { SignInActions } from "./SignInActions";
import { usePanelFade } from "../design-system/usePageFeedback";
import { useState } from "react";
import { queueInterval, QueueNotice } from "./PlayStatus";
import { ReportProfile } from "../profiles/ReportProfile";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  Check,
  DoorOpen,
  Gamepad2,
  ShieldCheck,
  Undo2,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import type {
  CoreFriend,
  CorePlayer,
  CoreSocial,
} from "@mindclash/shared/game";
import { useAuthAction } from "../auth/AuthFields";
import { useAuth } from "../auth/AuthProvider";
import { Button, Dialog, Tabs } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { useCoreFeatures } from "./CoreFeatures";
import { useRead } from "./useRead";
import {
  AddFriend,
  Challenge,
  Identity,
  More,
  openFriendDialog,
  PlayerSearch,
} from "./FriendControls";
import { showApi } from "../quizshow/api";
import { coreApi } from "./core-api";
import "./core.css";
import "./friends.css";

export default function CoreFriends() {
  const { t } = useI18n();
  const { state } = useAuth();
  const features = useCoreFeatures();
  if (features.checking || state.status === "initializing")
    return <p role="status">{t("Wird geladen …")}</p>;
  if (!features.online) return <Navigate replace to="/play" />;
  if (state.status === "authenticated")
    return <Friends key={state.user.id} account={state.user.id} />;
  return (
    <article className="core-page core-friends friend-guest">
      <div className="ds-card">
        <span className="friend-symbol">
          <UsersRound size={40} aria-hidden="true" />
        </span>
        <h1>{t("Mit Freunden spielen")}</h1>
        <SignInActions
          returnTo="/friends"
          message={t("Melde dich an, um Freunde zu finden.")}
        >
          <Link className="ds-button ds-button--outline" to="/register">
            {t("Konto erstellen")}
          </Link>
        </SignInActions>
      </div>
    </article>
  );
}

function Friends({ account }: { account: string }) {
  const { t, label, locale } = useI18n();
  const navigate = useNavigate();
  const action = useAuthAction();
  const [params, setParams] = useSearchParams();
  const tab = Math.max(
    0,
    ["friends", "requests", "invites", "blocked"].indexOf(
      params.get("tab") ?? "",
    ),
  );
  const fadePanel = usePanelFade(tab);
  function setTab(index: number) {
    setParams(
      index
        ? { tab: ["friends", "requests", "invites", "blocked"][index]! }
        : {},
      { replace: true },
    );
  }
  const [term, setTerm] = useState("");
  const [add, setAdd] = useState(false);
  const result = useRead(
    (signal) => coreApi.friends(account, signal),
    account,
    8000,
  );
  const queue = useRead(
    (signal) => coreApi.queue(account, signal),
    account,
    queueInterval,
  );
  const active =
    !queue.error && queue.value?.status === "matched"
      ? queue.value.matchId
      : undefined;
  const social = result.value;
  const query = term.trim().replace(/^@/, "").toLocaleLowerCase(locale);
  const matches = (text: string) =>
    text.toLocaleLowerCase(locale).includes(query);
  const filter = (p: CorePlayer) =>
    matches(p.username) || matches(p.displayName);
  const noMatch = t("Keine Treffer für „{name}“.", { name: term.trim() });
  const online =
    social?.friends.filter(
      (p) => p.details && p.details.status !== "offline",
    ) ?? [];
  const groups = [
    {
      label: t("Online"),
      players: online.filter(filter),
    },
    {
      label: t("Offline"),
      players:
        social?.friends.filter(
          (p) => p.details?.status === "offline" && filter(p),
        ) ?? [],
    },
    {
      label: t("Privates Profil"),
      players: social?.friends.filter((p) => !p.details && filter(p)) ?? [],
    },
  ];
  function change(player: CorePlayer, kind: "accept" | "remove" | "unblock") {
    void action.run(async () => {
      await coreApi.social(
        account,
        player.id,
        kind,
        new AbortController().signal,
      );
      result.reload();
    });
  }
  function friendRow(player: CoreFriend) {
    const info = player.details;
    return (
      <li key={player.id} className="friend-row">
        <Identity player={player} />
        {info && (
          <>
            <span className="friend-status" data-status={info.status}>
              {info.status === "online"
                ? t("Online")
                : info.status === "busy"
                  ? t("Im Spiel")
                  : t("Offline")}
            </span>
            <span className="friend-level">
              <span>{t("Level {n}", { n: info.level })}</span>
              <span aria-hidden>{info.level}</span>
            </span>
          </>
        )}
        <Challenge
          account={account}
          player={player}
          disabled={
            queue.value?.status !== "idle" ||
            !!queue.error ||
            (!!info && info.status !== "online")
          }
        />
        <More
          player={player}
          account={account}
          refresh={result.reload}
          remove
        />
      </li>
    );
  }
  function requests(
    list: CorePlayer[],
    kind: "incoming" | "outgoing" | "blocked",
  ) {
    const items = list.filter(filter);
    return items.length ? (
      <ul>
        {items.map((player) => (
          <li key={player.id} className="friend-line">
            <Identity player={player} />
            <div className="friend-actions">
              {kind === "outgoing" && <span>{t("Ausstehend")}</span>}
              {kind === "incoming" && (
                <Button
                  disabled={action.pending}
                  className="friend-add ds-button--sm"
                  onClick={() => change(player, "accept")}
                >
                  <Check size={17} aria-hidden />
                  {t("Annehmen")}
                </Button>
              )}
              <Button
                disabled={action.pending}
                variant="outline"
                className="ds-button--sm"
                onClick={() =>
                  change(player, kind === "blocked" ? "unblock" : "remove")
                }
              >
                {kind === "outgoing" && <Undo2 size={17} aria-hidden />}
                {kind === "incoming" && <X size={17} aria-hidden />}
                {kind === "blocked"
                  ? t("Blockierung aufheben")
                  : kind === "outgoing"
                    ? t("Zurückziehen")
                    : t("Ablehnen")}
              </Button>
              {kind === "blocked" && <ReportProfile id={player.id} social />}
              {kind === "incoming" && (
                <More
                  player={player}
                  account={account}
                  refresh={result.reload}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="friend-note" data-empty={!query && kind === "blocked"}>
        {!query && kind === "blocked" && <ShieldCheck aria-hidden size={44} />}
        {query
          ? noMatch
          : kind === "blocked"
            ? t("Keine blockierten Spieler.")
            : t("Keine Einträge.")}
      </p>
    );
  }
  function invitations(data: CoreSocial) {
    const items = data.invitations.filter((invite) => matches(invite.host));
    return items.length ? (
      <ul>
        {items.map((invite) => (
          <li
            key={"roomId" in invite ? "show-" + invite.roomId : invite.matchId}
            className="friend-line"
          >
            <span className="friend-avatar" aria-hidden>
              {Array.from(invite.host)[0]?.toUpperCase()}
            </span>
            <strong>
              {t("Einladung von {name}", { name: invite.host })}
              {"roomId" in invite && " · " + t("Pyramide")}
            </strong>
            <Button
              className="friend-add"
              disabled={action.pending || !!active}
              onClick={() =>
                void action.run(async () => {
                  const signal = new AbortController().signal;
                  if ("roomId" in invite) {
                    const room = await showApi.join(
                      account,
                      { id: invite.roomId },
                      signal,
                    );
                    void navigate("/quizshow/" + room.roomId);
                  } else {
                    await coreApi.accept(account, invite.matchId, signal);
                    void navigate("/match/" + invite.matchId);
                  }
                })
              }
            >
              <DoorOpen size={19} aria-hidden />
              {t("Lobby beitreten")}
            </Button>
          </li>
        ))}
      </ul>
    ) : (
      <p className="friend-note">
        {query ? noMatch : t("Keine offenen Einladungen.")}
      </p>
    );
  }
  return (
    <article className="core-page core-friends">
      <header className="friend-heading">
        <div>
          <h1>{t("Freunde")}</h1>
          <p className="sr-only">
            {t("Finde Freunde und fordere sie zum Duell heraus.")}
          </p>
          {!tab && social && (
            <span className="friend-online">
              {online.length} {t("Online")}
            </span>
          )}
        </div>
        <Link
          className="ds-button ds-button--outline"
          to={active ? "/match/" + active : "/play?modus=unranked"}
        >
          <Gamepad2 size={18} aria-hidden="true" />
          {active ? t("Zur laufenden Partie") : t("Mit Freunden spielen")}
        </Link>
        <Button
          variant={tab === 1 || tab === 2 ? "outline" : "primary"}
          className="friend-add"
          disabled={!social}
          data-sound="menuOpen"
          onClick={openFriendDialog(setAdd)}
        >
          <UserPlus size={23} aria-hidden="true" />
          {t("Freund hinzufügen")}
        </Button>
      </header>
      {queue.value?.status === "waiting" && (
        <QueueNotice
          account={account}
          queue={queue.value}
          reload={queue.reload}
        />
      )}
      <div className="friend-panel ds-card">
        <PlayerSearch
          term={term}
          update={setTerm}
          submit={() => {
            setAdd(true);
          }}
        />
        {social && (
          <Dialog
            open={add}
            title={t("Freund hinzufügen")}
            close={() => setAdd(false)}
            variant="modal"
          >
            {add && (
              <AddFriend
                account={account}
                initial={term}
                close={() => setAdd(false)}
                social={social}
                refresh={result.reload}
                done={() => {
                  setAdd(false);
                  setTerm("");
                  setTab(1);
                  result.reload();
                }}
              />
            )}
          </Dialog>
        )}
        {action.error && <p role="alert">{action.error}</p>}
        {(result.error || queue.error) && (
          <p className="friend-panel" role="alert">
            {label(result.error || queue.error || "")}{" "}
            <Button
              onClick={() => {
                result.reload();
                queue.reload();
              }}
            >
              {t("Erneut laden")}
            </Button>
          </p>
        )}
        {!social && !result.error && (
          <p className="friend-panel" role="status">
            {t("Wird geladen …")}
          </p>
        )}
        {social && (
          <div ref={fadePanel} className="friend-list">
            <Tabs
              label={t("Freunde")}
              selectedIndex={tab}
              onSelect={setTab}
              tabs={[
                {
                  label: t("Freunde"),
                  count: social.friends.length,
                  content: groups.some((group) => group.players.length) ? (
                    <>
                      <div className="friend-labels" aria-hidden>
                        <span>{t("Spieler")}</span>
                        <span>{t("Level")}</span>
                        <span>{t("Status")}</span>
                      </div>
                      {groups.map(
                        ({ label, players }, index) =>
                          players.length > 0 && (
                            <section key={label} className="friend-group">
                              <h2 className={index < 2 ? "sr-only" : undefined}>
                                {label} <span>·</span> {players.length}
                              </h2>
                              <ul>{players.map(friendRow)}</ul>
                            </section>
                          ),
                      )}
                    </>
                  ) : (
                    <div className="friend-empty">
                      <UsersRound size={42} aria-hidden="true" />
                      <h2>{query ? noMatch : t("Noch keine Freunde")}</h2>
                      {query && (
                        <Button
                          variant="outline"
                          data-sound="menuOpen"
                          onClick={openFriendDialog(setAdd)}
                        >
                          {t("Spieler suchen")}
                        </Button>
                      )}
                    </div>
                  ),
                },
                {
                  label: t("Anfragen"),
                  count: social.incoming.length + social.outgoing.length,
                  content: (
                    <>
                      <section>
                        <h2>{t("Eingehende Anfragen")}</h2>
                        {requests(social.incoming, "incoming")}
                      </section>
                      <section>
                        <h2>{t("Gesendete Anfragen")}</h2>
                        {requests(social.outgoing, "outgoing")}
                      </section>
                    </>
                  ),
                },
                {
                  label: t("Einladungen"),
                  count: social.invitations.length,
                  content: invitations(social),
                },
                {
                  label: t("Blockiert"),
                  count: social.blocked.length || undefined,
                  content: requests(social.blocked, "blocked"),
                },
              ]}
            />
            <p className="sr-only">
              {t("Füge Freunde über ihren Benutzernamen hinzu.")}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
