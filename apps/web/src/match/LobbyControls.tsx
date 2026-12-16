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
  const [manualLink, setManualLink] = useState("");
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
  function invitation(code: string) {
    const url = new URL("/play", window.location.origin);
    url.searchParams.set("modus", pyramid ? "pyramid" : "unranked");
    url.searchParams.set("code", code);
    return url.href;
  }
  return (
    <section className="match-score-panel">
      <h2>{t("Private Lobby")}</h2>
      <p>
        {t("{count} von {capacity} Spielern", { count: players, capacity })}
      </p>
      {host && lobby && (
        <div className="ds-actions">
          <span>
            {t("Lobby-Code")} <strong>{lobby.code}</strong>
          </span>
          <Button
            variant="outline"
            onClick={() =>
              void action.run(async () => {
                const url = invitation(lobby.code);
                setFeedback("");
                try {
                  await navigator.clipboard.writeText(url);
                  setManualLink("");
                  setFeedback("Einladungslink kopiert.");
                } catch {
                  setManualLink(url);
                }
              })
            }
          >
            {t("Link kopieren")}
          </Button>
          {typeof navigator.share === "function" && (
            <Button variant="outline" disabled={action.pending} onClick={() =>
              void action.run(async () => {
                const url = invitation(lobby.code);
                setFeedback("");
                setManualLink("");
                try {
                  await navigator.share({ title: "MINDCLASH", url });
                } catch (error) {
                  if (!(error instanceof DOMException && error.name === "AbortError"))
                    setManualLink(url);
                }
              })
            }>{t("Einladungslink teilen")}</Button>
          )}
        </div>
      )}
      {host && manualLink && (
        <label className="manual-invite" role="status">
          {t("Link zum manuellen Kopieren")}
          <input
            readOnly
            value={manualLink}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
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
    </section>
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
