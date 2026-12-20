import { SignInActions } from "./SignInActions";
import { usePanelFade } from "../design-system/usePageFeedback";
import { useState } from "react";
import { queueInterval, QueueNotice } from "./PlayStatus";
import { ReportProfile } from "../profiles/ReportProfile";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Swords, UserPlus, UsersRound } from "lucide-react";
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
    <article className="core-page core-friends">
      <header className="friend-heading">
        <h1>{t("Freunde")}</h1>
      </header>
      <div className="friend-panel friend-empty">
        <UsersRound size={40} aria-hidden="true" />
        <SignInActions
          returnTo="/friends"
          message={t("Melde dich an, um Freunde zu finden.")}
        />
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
  const groups = [
    {
      label: t("Online"),
      players:
        social?.friends.filter(
          (p) => p.details && p.details.status !== "offline" && filter(p),
        ) ?? [],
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
              {t("Level {n}", { n: info.level })}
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
              {kind === "incoming" && (
                <Button
                  disabled={action.pending}
                  className="friend-add"
                  onClick={() => change(player, "accept")}
                >
                  {t("Annehmen")}
                </Button>
              )}
              <Button
                disabled={action.pending}
                variant="outline"
                onClick={() =>
                  change(player, kind === "blocked" ? "unblock" : "remove")
                }
              >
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
      <p className="friend-note">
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
            <Mail aria-hidden="true" />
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
          <p>{t("Finde Freunde und fordere sie zum Duell heraus.")}</p>
        </div>
        <Button
          className="friend-add"
          disabled={!social}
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
        <div ref={fadePanel} className="friend-panel">
          <Tabs
            label={t("Freunde")}
            selectedIndex={tab}
            onSelect={setTab}
            tabs={[
              {
                label: t("Freunde"),
                count: social.friends.length,
                content: groups.some((group) => group.players.length) ? (
                  groups.map(
                    ({ label, players }) =>
                      players.length > 0 && (
                        <section key={label}>
                          <h2>
                            {label} <span>·</span> {players.length}
                          </h2>
                          <ul>{players.map(friendRow)}</ul>
                        </section>
                      ),
                  )
                ) : (
                  <div className="friend-empty">
                    <UsersRound size={42} aria-hidden="true" />
                    <h2>{query ? noMatch : t("Noch keine Freunde")}</h2>
                    {query && (
                      <Button
                        variant="outline"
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
          <footer>
            <span>
              <UserPlus size={19} aria-hidden="true" />
              {t("Füge Freunde über ihren Benutzernamen hinzu.")}
            </span>
            <Link to={active ? "/match/" + active : "/play?modus=unranked"}>
              <Swords size={18} aria-hidden="true" />
              {active ? t("Zur laufenden Partie") : t("Mit Freunden spielen")}
            </Link>
          </footer>
        </div>
      )}
    </article>
  );
}
