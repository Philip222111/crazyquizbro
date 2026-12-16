import { ShareCode } from "../lobby/Room";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { CoreLobby, CorePlayer } from "@mindclash/shared/game";
import { useAuthAction } from "../auth/AuthFields";
import { coreApi } from "../app/core-api";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel } from "./api";

export function LobbyControls({
  account,
  matchId,
  players,
  capacity,
  host,
  pyramid,
}: {
  account: string;
  matchId: string;
  players: number;
  capacity: number;
  host: boolean;
  pyramid: boolean;
}) {
  const { t, label } = useI18n();
  const action = useAuthAction();
  const [lobby, setLobby] = useState<CoreLobby>();
  const [friends, setFriends] = useState<CorePlayer[]>([]);
  const [selected, setSelected] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loadError, setLoadError] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!host) return;
    const controller = new AbortController();
    void Promise.allSettled([
      coreApi.lobby(account, matchId, controller.signal),
      coreApi.friends(account, controller.signal),
    ]).then(([details, social]) => {
      if (controller.signal.aborted) return;
      if (details.status === "fulfilled") setLobby(details.value);
      if (social.status === "fulfilled") setFriends(social.value.friends);
      setLoadError(
        details.status === "rejected"
          ? errorLabel(details.reason)
          : social.status === "rejected"
            ? errorLabel(social.reason)
            : "",
      );
    });
    return () => controller.abort();
  }, [account, matchId, host, attempt]);
  return (
    <div className="room-invite">
      {host && lobby && (
        <ShareCode code={lobby.code} mode={pyramid ? "pyramid" : "unranked"} />
      )}
      {host && !lobby && !loadError && (
        <p role="status">{t("Wird geladen …")}</p>
      )}
      {host && !!friends.length && players < capacity && (
        <form
          className="core-filter"
          onSubmit={(event) => {
            event.preventDefault();
            void action.run(async () => {
              setFeedback("");
              await coreApi.invite(
                account,
                matchId,
                selected,
                new AbortController().signal,
              );
              setFeedback("Einladung gesendet.");
            });
          }}
        >
          <label>
            {t("Freund einladen")}
            <select
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
              required
            >
              <option value="">{t("Auswählen")}</option>
              {friends.map(({ id, displayName, username }) => (
                <option key={id} value={id}>
                  {displayName} @{username}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="submit"
            variant="outline"
            disabled={action.pending || !selected}
          >
            {t("Einladen")}
          </Button>
        </form>
      )}
      {feedback && <p role="status">{label(feedback)}</p>}
      {action.error && <p role="alert">{label(action.error)}</p>}
      {loadError && (
        <p role="alert">
          {label(loadError)}{" "}
          <Button onClick={() => retry(attempt + 1)}>
            {t("Erneut laden")}
          </Button>
        </p>
      )}
    </div>
  );
}

export function Rematch({
  account,
  matchId,
  ranked = false,
}: {
  account: string;
  matchId: string;
  ranked?: boolean;
}) {
  const { t, label } = useI18n();
  const navigate = useNavigate();
  const action = useAuthAction();
  return (
    <>
      <Button
        variant={ranked ? "outline" : "primary"}
        disabled={action.pending}
        onClick={() =>
          void action.run(async () => {
            const next = await coreApi.rematch(
              account,
              matchId,
              new AbortController().signal,
            );
            void navigate("/match/" + next.matchId);
          })
        }
      >
        {t(ranked ? "Rückkampf ohne Wertung" : "Rückkampf")}
      </Button>
      {action.error && <p role="alert">{label(action.error)}</p>}
    </>
  );
}
