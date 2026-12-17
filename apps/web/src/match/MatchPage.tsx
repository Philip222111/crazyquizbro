import { AnswerReview } from "./AnswerReview";
import { Environment } from "../environments/Environment";
import { useI18n } from "../i18n/LanguageProvider";
import { PlayerProvider } from "../profiles/PlayerProvider";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Radio, Settings2 } from "lucide-react";
import type { GameSnapshot } from "@mindclash/shared/game";
import { audio } from "../audio/AudioService";
import { useGameAudio } from "../audio/useGameAudio";
import type { AudioCue } from "../audio/cues";
import { AuthProvider, useAuth } from "../auth/AuthProvider";
import { Button, IconButton, Modal, Switch } from "../components/ui";
import { worldStyle } from "../design-system/themes";
import { AudioOptions, DisplayOptions } from "../settings/SettingsOptions";
import {
  displayKey,
  readDisplay,
  type DisplaySettings,
} from "../settings/display";
import { MatchClock } from "./MatchClock";
import {
  ConnectionStatus,
  MatchCompletion,
  Participants,
  Preparation,
  RoundProgress,
} from "./MatchPanels";
import { ComboIndicator, ScoreCounter } from "./MatchScore";
import { QuestionScreen } from "./QuestionScreen";
import { PyramidBoard } from "./PyramidBoard";
import { terminal } from "./state";
import { useMatch } from "./useMatch";
import { RepeatTraining } from "../training/RepeatTraining";
import { readShortcuts, saveShortcuts } from "../settings/shortcuts";
import { TeamRoom } from "./TeamRoom";
import { Rematch } from "./LobbyControls";
import "../app/core.css";
import "./match.css";

function useMatchCues(
  snapshot: GameSnapshot | undefined,
  audible: boolean,
  connected: boolean,
) {
  const shouldSignal = useGameAudio(audio, connected, audible);
  const previous = useRef<GameSnapshot>(undefined);
  useEffect(() => {
    if (!snapshot) return;
    const signal = shouldSignal();
    if (snapshot.version === previous.current?.version) return;
    const before = previous.current;
    previous.current = snapshot;
    if (!before || !signal) return;
    let cue: AudioCue | undefined;
    let pointsEarned = false;
    if (snapshot.phase === "COMPLETED") cue = "matchEnd";
    else if (snapshot.phase === "STARTING" && before.phase !== "STARTING")
      cue = "matchFound";
    else if (
      snapshot.round?.phase === "PREPARING" &&
      snapshot.round.id !== before.round?.id
    )
      cue = "roundEnd";
    else if (
      snapshot.round?.phase === "QUESTION_ACTIVE" &&
      (before.round?.id !== snapshot.round.id ||
        before.round.phase !== "QUESTION_ACTIVE")
    )
      cue = "roundStart";
    else if (
      snapshot.round?.resolution &&
      (before.round?.id !== snapshot.round.id || !before.round.resolution)
    ) {
      const pyramid = snapshot.presentation.pyramid;
      if (pyramid) cue = pyramid.roundCleared ? "correct" : "incorrect";
      else {
        const score = snapshot.scoring?.round;
        pointsEarned = Boolean(score?.total && !score?.milestone);
        cue = score?.milestone
          ? "streak"
          : snapshot.round.resolution.outcome === "CORRECT"
            ? "correct"
            : snapshot.round.resolution.outcome === "INCORRECT"
              ? "incorrect"
              : "timerExpired";
      }
    }
    if (cue) void audio.play(cue);
    if (pointsEarned) {
      const timer = window.setTimeout(audio.cueForCurrentView("points"), 310);
      return () => window.clearTimeout(timer);
    }
  }, [snapshot, audible]);
}
function useMotion(prefs: DisplaySettings) {
  const [reduce, setReduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduce(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return prefs.motion === "full" && !reduce;
}

export function MatchAuth({
  children,
}: {
  children: (id: string) => React.ReactNode;
}) {
  return (
    <AuthProvider keepSessionOnNetworkError>
      <PlayerProvider>
        <LanguageProvider>
          <MatchAccess>{children}</MatchAccess>
        </LanguageProvider>
      </PlayerProvider>
    </AuthProvider>
  );
}
function MatchAccess({
  children,
}: {
  children: (id: string) => React.ReactNode;
}) {
  const { t } = useI18n();
  const { state, refresh } = useAuth();
  const location = useLocation();
  if (state.status === "authenticated") return children(state.user.id);
  if (state.status === "guest" && state.trainingPlayer)
    return children(state.trainingPlayer.id);
  return (
    <main className="match-shell">
      <section className="match-stage match-standalone">
        <Brand />
        <h1>
          {state.status === "initializing"
            ? t("Sitzung wird geprüft")
            : t("Matchzugang")}
        </h1>
        {state.status === "guest" && (
          <Link
            className="ds-button ds-button--primary"
            to={"/login?weiter=" + encodeURIComponent(location.pathname)}
          >
            {t("Anmelden")}
          </Link>
        )}
        {state.status === "error" && (
          <>
            <p role="alert">{t("Die Sitzung konnte nicht geprüft werden.")}</p>
            <Button onClick={() => void refresh()}>{t("Erneut prüfen")}</Button>
          </>
        )}
        <Link to="/">{t("Zur Übersicht")}</Link>
      </section>
    </main>
  );
}
function Brand() {
  return (
    <img
      className="match-brand"
      src="/branding/mindclash-horizontal.svg"
      alt="MINDCLASH"
    />
  );
}
function MatchArena({ account, id }: { account: string; id: string }) {
  const { label, t } = useI18n();
  const { state } = useAuth();
  const session = useMatch(account, id);
  const { frame, result, resultError, error, link } = session;
  const snapshot = frame?.snapshot;
  useEffect(() => {
    if (
      state.status !== "guest" ||
      state.trainingPlayer?.id !== account ||
      !result ||
      snapshot?.phase !== "COMPLETED"
    )
      return;
    try {
      sessionStorage.setItem("mindclash.guestResult." + account, id);
    } catch {
      /* Results remain visible on this page. */
    }
  }, [account, id, state, result, snapshot?.phase]);
  const [prefs, setPrefs] = useState(readDisplay);
  const [shortcuts, setShortcuts] = useState(readShortcuts);
  const [overlay, setOverlay] = useState<"settings" | "exit">();
  const [audible, setAudible] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const navigate = useNavigate();
  const motion = useMotion(prefs);
  useMatchCues(snapshot, audible, link === "live" || link === "http");
  const completed = terminal(snapshot?.phase);
  const category = snapshot?.round?.category;
  const training = snapshot?.presentation.trainingMode;
  const botTraining = training === "BOT_DUEL" || training === "BOT_ARENA";
  const gameMode = snapshot?.presentation.mode;
  const pyramid = snapshot?.presentation.pyramid;
  const teamSize = snapshot?.presentation.teamSize;
  const modeLabel =
    gameMode === "PYRAMID"
      ? "Pyramide"
      : gameMode === "RANKED"
        ? "Ranked"
        : gameMode === "UNRANKED"
          ? "Unranked"
          : training
            ? botTraining
              ? "Training"
              : "Solo"
            : "Referenzmatch";
  const exitPath = gameMode === "REFERENCE" ? "/" : "/play";
  const canCancel = !completed && snapshot?.presentation.canCancel;
  const leave = () => {
    if (!snapshot || completed) void navigate(exitPath);
    else setOverlay("exit");
  };
  useEffect(() => {
    document.title = "Match | MINDCLASH";
    audio.setScene("match");
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      audio.setScene("menu");
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (snapshot?.phase === "CANCELLED" || snapshot?.phase === "FAILED")
      setOverlay((current) => (current === "exit" ? undefined : current));
  }, [snapshot?.phase]);
  function changeDisplay(patch: Partial<DisplaySettings>) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      localStorage.setItem(displayKey, JSON.stringify(next));
    } catch {
      /* session settings still apply */
    }
  }
  function activateSound() {
    setAudible(true);
    void audio.unlock();
  }
  return (
    <div
      className="match-shell"
      style={worldStyle(category?.rootSlug ?? "weltraum")}
      data-quality={prefs.quality}
      data-motion-level={prefs.motion}
      data-particles={prefs.particles}
      data-glow={prefs.glow}
      data-background={prefs.background}
      data-hidden={hidden}
      onPointerDown={activateSound}
      onKeyDown={(event) => {
        if (!event.repeat && event.key !== "Tab") activateSound();
      }}
    >
      {gameMode && gameMode !== "REFERENCE" && (
        <Environment
          prefs={prefs}
          game={
            gameMode === "RANKED"
              ? "ranked"
              : gameMode === "UNRANKED"
                ? "unranked"
                : gameMode === "PYRAMID"
                  ? "pyramid"
                  : "training"
          }
        />
      )}
      <a href="#match-main" className="skip">
        {t("Zum Match")}
      </a>
      <header className="match-header">
        <div className="match-mark">
          <Brand />
          <span>
            {label(modeLabel)} {teamSize ? `${teamSize}v${teamSize}` : ""}
          </span>
        </div>
        <div className="match-controls">
          <ConnectionStatus link={link} />
          <IconButton
            label={t("Match-Einstellungen")}
            variant="ghost"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              setOverlay("settings");
            }}
          >
            <Settings2 size={20} />
          </IconButton>
          <IconButton
            label={t("Match verlassen")}
            variant="danger"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              leave();
            }}
          >
            <ArrowLeft size={20} />
          </IconButton>
        </div>
      </header>
      <main className="match-content" id="match-main">
        {!snapshot || !frame ? (
          <section className="match-stage match-standalone">
            <h1>
              {error ? t("Match nicht verfügbar") : t("Match wird geladen")}
            </h1>
            {error && (
              <div role="alert">
                <p>{label(error)}</p>
                <Button onClick={session.refresh}>{t("Erneut laden")}</Button>
              </div>
            )}
          </section>
        ) : (
          <>
            {error && (
              <div className="match-notice" role="alert">
                <Radio size={18} aria-hidden="true" />
                <span>
                  {label(error)} {t("Letzter bestätigter Stand.")}
                </span>
                <Button onClick={session.refresh} variant="outline">
                  {t("Synchronisieren")}
                </Button>
              </div>
            )}
            {link === "offline" && !error && (
              <p className="match-notice" role="status">
                {t(
                  "Verbindung unterbrochen. Die Antwortzeit läuft auf dem Server weiter.",
                )}
              </p>
            )}
            {(snapshot.phase === "WAITING_FOR_PLAYERS" ||
              snapshot.phase === "READY") &&
            (gameMode === "RANKED" ||
              gameMode === "UNRANKED" ||
              gameMode === "PYRAMID") ? (
              <TeamRoom
                account={account}
                matchId={id}
                snapshot={snapshot}
                session={session}
                leave={leave}
              />
            ) : (
              <div className="match-layout">
                <div className="match-primary">
                  {pyramid ? (
                    <PyramidBoard
                      progress={pyramid}
                      round={snapshot.round?.number}
                    />
                  ) : (
                    <RoundProgress snapshot={snapshot} />
                  )}
                  {completed ? (
                    <>
                      <MatchCompletion
                        snapshot={snapshot}
                        result={result}
                        resultError={resultError}
                        refresh={session.refresh}
                      >
                        {state.status === "guest" && result && (
                          <p>
                            {t(
                              "Der Link zur letzten Gastrunde bleibt beim Neuladen in diesem Tab erhalten. Mit einem Konto sammelst du ab der Anmeldung deine eigene Statistik.",
                            )}
                          </p>
                        )}
                        <div className="ds-actions result-actions">
                          {gameMode === "TRAINING" && result && (
                            <RepeatTraining account={account} matchId={id} />
                          )}
                          {(gameMode === "UNRANKED" ||
                            gameMode === "PYRAMID") &&
                            result && (
                              <Rematch account={account} matchId={id} />
                            )}
                          {gameMode === "RANKED" && result && (
                            <>
                              <Link
                                className="ds-button ds-button--primary"
                                to={`/play?modus=ranked&format=${teamSize ?? 1}`}
                              >
                                {t("Erneut suchen")}
                              </Link>
                              <Rematch account={account} matchId={id} ranked />
                            </>
                          )}
                          <Link
                            className="match-return ds-button ds-button--outline"
                            to={exitPath}
                          >
                            <ArrowLeft size={18} aria-hidden />
                            {gameMode === "REFERENCE"
                              ? t("Zur Übersicht")
                              : t("Spielmodi")}
                          </Link>
                        </div>
                      </MatchCompletion>
                      {snapshot.phase === "COMPLETED" && result?.review && (
                        <AnswerReview
                          account={account}
                          matchId={id}
                          practiceEnabled={result.practiceEnabled === true}
                          entries={result.review}
                          total={
                            result.own.correct +
                            result.own.incorrect +
                            result.own.timeout
                          }
                        />
                      )}
                    </>
                  ) : snapshot.phase === "WAITING_FOR_PLAYERS" ||
                    snapshot.phase === "READY" ? (
                    <Preparation snapshot={snapshot} session={session} />
                  ) : snapshot.round?.phase === "PREPARING" ? (
                    <section className="match-stage match-intro">
                      <h1>
                        {snapshot.round.number === 1
                          ? t("Match startet")
                          : t("Nächste Runde")}
                      </h1>
                      {snapshot.round.opensAt && (
                        <MatchClock
                          key={snapshot.round.id}
                          countdown
                          sound={audible}
                          clock={frame.clock}
                          deadline={snapshot.round.opensAt}
                          duration={3000}
                          onExpired={session.refresh}
                        />
                      )}
                      <p>
                        {t("Runde")} {snapshot.round.number} {t("von")}{" "}
                        {snapshot.totalRounds}
                      </p>
                    </section>
                  ) : snapshot.round ? (
                    <QuestionScreen
                      key={snapshot.round.id}
                      round={snapshot.round}
                      online={gameMode === "RANKED" || gameMode === "UNRANKED"}
                      score={pyramid ? null : snapshot.scoring}
                      clock={frame.clock}
                      session={session}
                      overlay={!!overlay}
                      shortcuts={shortcuts}
                      sound={audible}
                      duration={snapshot.presentation.answerMs}
                    />
                  ) : (
                    <section className="match-stage">
                      <h1>{t("Warte auf die nächste Phase")}</h1>
                    </section>
                  )}
                </div>
                <div className="match-sidebar">
                  {snapshot.scoring && !pyramid && (
                    <section
                      className="match-score-panel"
                      aria-label={t("Deine Punkte")}
                    >
                      <ScoreCounter
                        total={snapshot.scoring.total}
                        motion={motion}
                      />
                      <ComboIndicator snapshot={snapshot} />
                    </section>
                  )}
                  <Participants snapshot={snapshot} />
                  {snapshot.round?.number === snapshot.totalRounds &&
                    !completed && (
                      <p className="match-last">{t("Letzte Runde")}</p>
                    )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
      <Modal
        open={overlay === "settings"}
        close={() => setOverlay(undefined)}
        title={t("Match-Einstellungen")}
      >
        <div className="match-dialog-body" data-motion-level={prefs.motion}>
          {snapshot && !completed && (
            <p>
              {t(
                "Die Antwortzeit läuft weiter, während dieser Dialog geöffnet ist.",
              )}
            </p>
          )}
          <h4>{t("Darstellung")}</h4>
          <DisplayOptions value={prefs} change={changeDisplay} />
          <Switch
            label={t("Tastaturhinweise und Zifferntasten")}
            checked={shortcuts}
            onChange={(event) => {
              setShortcuts(event.target.checked);
              saveShortcuts(event.target.checked);
            }}
          />
          <h4>{t("Audio")}</h4>
          <AudioOptions />
        </div>
      </Modal>
      <Modal
        open={overlay === "exit"}
        close={() => setOverlay(undefined)}
        title={t("Match verlassen")}
      >
        <div className="match-dialog-body">
          <p>
            {canCancel
              ? t(
                  "Du kannst die Ansicht verlassen oder den Match für alle abbrechen.",
                )
              : t(
                  "Der Match läuft weiter. Über denselben Link kannst du zurückkehren.",
                )}
          </p>
          <div className="ds-actions">
            <Button variant="outline" onClick={() => setOverlay(undefined)}>
              {t("Weiterspielen")}
            </Button>
            <Button variant="danger" onClick={() => void navigate(exitPath)}>
              {t("Zur Übersicht")}
            </Button>
            {canCancel && (
              <Button
                variant="danger"
                disabled={session.action?.pending || link === "offline"}
                onClick={() => session.command("cancel")}
              >
                {t("Match abbrechen")}
              </Button>
            )}
          </div>
          {session.action?.intent.kind === "cancel" &&
            session.action.message && (
              <p role="alert">{label(session.action.message)}</p>
            )}
        </div>
      </Modal>
    </div>
  );
}

export default function MatchPage() {
  const { t } = useI18n();
  const { matchId } = useParams();
  if (!matchId || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(matchId))
    return (
      <main className="match-shell">
        <section className="match-stage match-standalone">
          <h1>{t("Match nicht verfügbar")}</h1>
          <Link to="/">{t("Zur Übersicht")}</Link>
        </section>
      </main>
    );
  const id = matchId.toLowerCase();
  return (
    <MatchAuth>
      {(account) => <MatchArena key={account + id} account={account} id={id} />}
    </MatchAuth>
  );
}
