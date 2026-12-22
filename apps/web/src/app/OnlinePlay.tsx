import { useEffect, useRef, useState } from "react";
import {
  JoinCard,
  JoinShortcut,
  LobbyArt,
  useInvitation,
} from "../lobby/Entry";
import { QueueClock } from "./QueueClock";
import { useCoreFeatures } from "./CoreFeatures";
import { Link } from "react-router-dom";
import { Swords, Plus, LogIn, X, Bot } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Locale } from "@mindclash/shared";
import {
  coreMatchRules,
  teamCapacities,
  type QueueState,
} from "@mindclash/shared/game";
import { Button, Card, Spinner } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { nativeNames } from "../i18n/messages";
import { errorLabel, uncertain } from "../match/api";
import { usePlayer } from "../profiles/PlayerProvider";
import { RankingVisibility } from "./RankingVisibility";
import { ModeSummary } from "./CoreOnlinePages";
import { coreApi } from "./core-api";
import { OpenTriviaCredit } from "./QuestionLanguage";

export function OnlinePlay({
  account,
  mode,
  code,
  format,
}: {
  account: string;
  mode: "ranked" | "unranked";
  code: string | null;
  format: string | null;
}) {
  const { t, label, locale: language, busy: languageBusy } = useI18n();
  const navigate = useNavigate();
  const { training } = useCoreFeatures();
  const player = usePlayer();
  const needsPublic =
    mode === "ranked" && !player.profile?.privacy.publicProfile;
  const invitation = useInvitation(code, "unranked");
  const [capacity, setCapacity] = useState<number>(
    () => teamCapacities.find((value) => String(value / 2) === format) ?? 2,
  );
  const [queue, setQueue] = useState<QueueState>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pollError, setPollError] = useState("");
  const [ended, setEnded] = useState(false);
  const wasWaiting = useRef(false);
  function acceptQueue(next: QueueState, commanded = false) {
    setPollError("");
    if (commanded || next.status !== "idle") setEnded(false);
    else if (wasWaiting.current) setEnded(true);
    wasWaiting.current = next.status === "waiting";
    setQueue(next);
  }
  const action = useRef<AbortController | undefined>(undefined);
  const revision = useRef(0);
  const lobbyRequest = useRef<
    { capacity: number; language: Locale; requestId: string } | undefined
  >(undefined);
  useEffect(() => () => action.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let pending = false;
    async function refresh() {
      if (document.hidden || pending || controller.signal.aborted) return;
      pending = true;
      const observed = revision.current;
      try {
        const result = await coreApi.queue(account, controller.signal);
        if (
          controller.signal.aborted ||
          action.current ||
          observed !== revision.current
        )
          return;
        acceptQueue(result);
      } catch (reason) {
        if (
          !controller.signal.aborted &&
          !action.current &&
          observed === revision.current
        )
          setPollError(errorLabel(reason));
      } finally {
        pending = false;
        if (!controller.signal.aborted && !document.hidden)
          timer = setTimeout(() => void refresh(), 2200);
      }
    }
    function wake() {
      clearTimeout(timer);
      void refresh();
    }
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    void refresh();
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      clearTimeout(timer);
      controller.abort();
    };
  }, [account]);
  useEffect(() => {
    if (queue?.status === "matched") void navigate("/match/" + queue.matchId);
  }, [queue, navigate]);
  async function run<T>(
    work: (signal: AbortSignal) => Promise<T>,
    done: (value: T) => void,
    lobby = false,
  ) {
    if (action.current) return;
    const controller = new AbortController();
    action.current = controller;
    revision.current++;
    setBusy(true);
    setError("");
    try {
      const value = await work(controller.signal);
      if (!controller.signal.aborted) done(value);
    } catch (reason) {
      if (!controller.signal.aborted) {
        if (lobby && !uncertain(reason)) lobbyRequest.current = undefined;
        setError(errorLabel(reason));
      }
    } finally {
      action.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const go = ({ matchId }: { matchId: string }) => {
    void navigate("/match/" + matchId);
  };
  const search = (
    <Button
      data-sound="launch"
      variant={mode === "ranked" ? "primary" : "outline"}
      disabled={busy || languageBusy}
      onClick={() =>
        void run(
          (signal) =>
            coreApi.enqueue(
              account,
              mode === "ranked" ? "RANKED" : "UNRANKED",
              capacity,
              signal,
              language,
            ),
          (next) => acceptQueue(next, true),
        )
      }
    >
      <Swords aria-hidden size={19} />
      {t("Match suchen")}
    </Button>
  );
  return (
    <Card className="core-panel core-setup lobby-entry" data-mode={mode}>
      {queue?.status === "waiting" ? (
        <div className="queue-search">
          <LobbyArt mode={queue.mode === "RANKED" ? "ranked" : "unranked"} />
          <h2>
            <Spinner decorative />
            {t("Mitspieler werden gesucht …")}
          </h2>
          <p role="status">
            {queue.mode === "RANKED" ? t("Ranked") : t("Unranked")} ·{" "}
            {`${queue.capacity / 2}v${queue.capacity / 2}`} ·{" "}
            <span lang={queue.language}>{nativeNames[queue.language]}</span>
          </p>
          <div className="queue-progress">
            <span>{t("Verbleibende Suchzeit")}</span>
            <QueueClock
              key={queue.expiresAt}
              expiresAt={queue.expiresAt}
              progress
            />
          </div>
          <div className="ds-actions">
            <Button
              variant="danger"
              disabled={busy}
              onClick={() =>
                void run(
                  (signal) => coreApi.cancel(account, signal),
                  (next) => acceptQueue(next, true),
                )
              }
            >
              <X aria-hidden size={19} />
              {t("Suche abbrechen")}
            </Button>
            {training && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  void run(
                    (signal) => coreApi.cancel(account, signal),
                    (next) => {
                      acceptQueue(next, true);
                      if (next.status === "idle")
                        void navigate("/play?modus=training&goal=bots");
                    },
                  )
                }
              >
                <Bot aria-hidden size={19} />
                {t("Suche beenden und gegen Bots trainieren")}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          {ended && (
            <p role="status">
              {t("Die Suche ist beendet. Du kannst erneut suchen.")}{" "}
              {training && (
                <Link to="/play?modus=training&goal=bots">
                  {t("Training gegen Bots")}
                </Link>
              )}
            </p>
          )}
          <div className="entry-grid" data-invite={!!code}>
            {mode === "unranked" && !code && <JoinShortcut />}
            <section className="entry-tile">
              <LobbyArt mode={mode} />
              <div className="entry-intro">
                <h2>
                  {mode === "ranked"
                    ? t("Ranglistenduell")
                    : t("Privates Duell")}
                </h2>
                <p>
                  {t("{count} Fragen · {seconds} Sekunden pro Frage", {
                    count: coreMatchRules.questionCount,
                    seconds: coreMatchRules.answerMs / 1000,
                  })}
                </p>
              </div>
              {needsPublic ? (
                player.profile ? (
                  <>
                    <p>
                      {t("Für Ranked brauchst du ein öffentliches Profil.")}
                    </p>
                    <div className="entry-buttons">
                      <RankingVisibility
                        key={player.profile.id}
                        profile={player.profile}
                        placement="ranked"
                      />
                    </div>
                  </>
                ) : player.error ? (
                  <Button variant="outline" onClick={player.reload}>
                    {t("Erneut laden")}
                  </Button>
                ) : (
                  <p role="status">{t("Wird geladen …")}</p>
                )
              ) : (
                <>
                  <fieldset className="core-form" disabled={busy}>
                    {language === "en" && <OpenTriviaCredit />}
                    <label>
                      {t("Teamformat")}
                      <select
                        value={capacity}
                        onChange={(event) =>
                          setCapacity(Number(event.target.value))
                        }
                      >
                        {teamCapacities.map((item) => (
                          <option key={item} value={item}>
                            {`${item / 2}v${item / 2}`}
                          </option>
                        ))}
                      </select>
                    </label>
                  </fieldset>
                  {mode === "ranked" ? (
                    <div className="entry-buttons">{search}</div>
                  ) : (
                    <Button
                      data-sound="menuOpen"
                      variant={invitation.joining ? "outline" : "primary"}
                      disabled={busy || languageBusy}
                      onClick={() => {
                        if (
                          lobbyRequest.current?.capacity !== capacity ||
                          lobbyRequest.current.language !== language
                        )
                          lobbyRequest.current = {
                            capacity,
                            language,
                            requestId: crypto.randomUUID(),
                          };
                        const request = lobbyRequest.current;
                        void run(
                          (signal) =>
                            coreApi.createLobby(
                              account,
                              capacity,
                              request.requestId,
                              signal,
                              "UNRANKED",
                              request.language,
                            ),
                          go,
                          true,
                        );
                      }}
                    >
                      <Plus size={19} aria-hidden />
                      {t("Private Lobby erstellen")}
                    </Button>
                  )}
                </>
              )}
            </section>
            {mode === "unranked" ? (
              <JoinCard
                mode={mode}
                busy={busy}
                invitation={invitation}
                join={(value) =>
                  void run((signal) => coreApi.join(account, value, signal), go)
                }
              />
            ) : (
              <section className="entry-tile ranked-profile">
                <span className="mode-kicker">{t("Dein Rang")}</span>
                <ModeSummary mode={mode} />
                <p>{t("Du hast einen Code? Spiele ohne Wertung.")}</p>
                <Link
                  className="ds-button ds-button--outline"
                  to={
                    "/play?modus=unranked" +
                    (code ? "&code=" + encodeURIComponent(code) : "")
                  }
                >
                  <LogIn size={19} aria-hidden />
                  {t("Mit Code beitreten")}
                </Link>
              </section>
            )}
          </div>
          {mode === "unranked" && (
            <div className="mode-bar">
              <ModeSummary mode={mode} />
              <div className="entry-buttons">{search}</div>
            </div>
          )}
        </>
      )}
      {pollError && (
        <p role="alert" data-queue-error>
          {label(pollError)}
        </p>
      )}
      {error && <p role="alert">{label(error)}</p>}
    </Card>
  );
}
