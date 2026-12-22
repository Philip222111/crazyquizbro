import { Check, Search, UserPlus } from "lucide-react";
import { useState } from "react";
import type { LobbyKind } from "@mindclash/shared/game";
import { useRead } from "../app/useRead";
import { coreApi } from "../app/core-api";
import { useAuthAction } from "../auth/AuthFields";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { ProfileAvatar } from "../profiles/ProfileArt";
import "./invite-friends.css";

export type InvitationTarget = { account: string; id: string; kind: LobbyKind };

export function InviteFriends({
  target: { account, id, kind },
  occupied,
  capacity,
}: {
  target: InvitationTarget;
  occupied: number;
  capacity: number;
}) {
  const { t, label, locale } = useI18n();
  const action = useAuthAction();
  const [search, setSearch] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const list = useRead(
    (signal) => coreApi.lobbyFriends(account, id, kind, signal),
    account + kind + id,
  );
  const query = search.trim().replace(/^@/, "").toLocaleLowerCase(locale);
  const friends = list.value?.filter((friend) =>
    [friend.displayName, friend.username].some((text) =>
      text.toLocaleLowerCase(locale).includes(query),
    ),
  );

  function send(userId: string) {
    void action.run(async () => {
      await coreApi.invite(
        account,
        id,
        kind,
        userId,
        new AbortController().signal,
      );
      setSent((previous) => [...previous, userId]);
    });
  }

  return (
    <div className="invite-friends ds-dialog-scroll">
      {list.error ? (
        <div role="alert">
          {label(list.error)}
          <Button variant="outline" onClick={list.reload}>
            {t("Erneut laden")}
          </Button>
        </div>
      ) : !friends ? (
        <p role="status">{t("Wird geladen …")}</p>
      ) : !list.value?.length ? (
        <p>{t("Aktuell kannst du keine weiteren Freunde einladen.")}</p>
      ) : (
        <>
          <p>
            {t("{count} von {capacity} Spielern", {
              count: occupied,
              capacity,
            })}
          </p>
          <label className="invite-search">
            <Search size={18} aria-hidden />
            <input
              type="search"
              placeholder={t("Spieler suchen")}
              aria-label={t("Spieler suchen")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          {!friends.length && (
            <p>{t("Keine Treffer für „{name}“.", { name: search.trim() })}</p>
          )}
          <ul>
            {friends.map((friend) => {
              const invited = friend.invited || sent.includes(friend.id);
              const status = friend.details?.status;
              return (
                <li key={friend.id}>
                  {friend.details ? (
                    <ProfileAvatar avatar={friend.details.avatar} size={44} />
                  ) : (
                    <span className="invite-initial" aria-hidden>
                      {Array.from(friend.displayName)[0]?.toUpperCase()}
                    </span>
                  )}
                  <div>
                    <strong>
                      <bdi>{friend.displayName}</bdi>
                    </strong>
                    <span>@{friend.username}</span>
                  </div>
                  {status && (
                    <small data-status={status}>
                      {t(
                        status === "online"
                          ? "Online"
                          : status === "busy"
                            ? "Im Spiel"
                            : "Offline",
                      )}
                    </small>
                  )}
                  <Button
                    className="ds-button--sm"
                    variant="outline"
                    disabled={invited || action.pending}
                    data-sound="confirm"
                    onClick={() => send(friend.id)}
                  >
                    {invited ? (
                      <Check size={17} aria-hidden />
                    ) : (
                      <UserPlus size={17} aria-hidden />
                    )}
                    {t(invited ? "Eingeladen" : "Einladen")}
                  </Button>
                </li>
              );
            })}
          </ul>
          {action.error && <p role="alert">{action.error}</p>}
          {!action.error && !action.pending && !!sent.length && (
            <p role="status">{t("Einladung gesendet.")}</p>
          )}
        </>
      )}
    </div>
  );
}
