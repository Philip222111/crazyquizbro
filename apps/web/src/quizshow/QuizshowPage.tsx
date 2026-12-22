import { CoreFeatureProvider } from "../app/CoreFeatures";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Volume2, VolumeX, Pause, Play } from "lucide-react";
import {
  showLevels,
  type ShowAction,
  type ShowFrame,
} from "@mindclash/shared/quizshow";
import { controlSounds } from "../audio/controlSounds";
import { CategoryReel } from "../match/CategoryReel";
import { MatchAuth } from "../match/MatchPage";
import { Environment } from "../environments/Environment";
import { nextSample, watchShow, type ShowSample } from "./showSync";
import { Button } from "../components/ui";
import { errorLabel, inaccessible } from "../match/api";
import { useI18n } from "../i18n/LanguageProvider";
import { readAudio } from "../audio/audio-settings";
import { readDisplay } from "../settings/display";
import { parseShowFrame, showApi } from "./api";
import { ShowArenaAudio, ShowConnection } from "./ShowSignals";
import { ShowLadder } from "./ShowLadder";
import { ShowPlayers, ShowResults, ShowRound } from "./ShowArena";
import { ShowLobby } from "./ShowLobby";
import { showAudio } from "./show-audio";
import "./quizshow.css";

function useShow(account: string, id: string) {
  const [sample, setSample] = useState<ShowSample>();
  const latest = useRef<ShowSample>(undefined);
  const [online, setOnline] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [readError, setReadError] = useState("");
  const [commandError, setCommandError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, retry] = useState(0);
  const pending = useRef<AbortController>(undefined);
  function accept(frame: ShowFrame) {
    const next = nextSample(latest.current, frame, performance.now());
    latest.current = next;
    setSample(next);
    setOnline(true);
    setReadError("");
  }
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    const stream =
      typeof EventSource === "undefined" ? null : showApi.events(id);
    const feed = watchShow({
      current: () => latest.current,
      hidden: () => document.hidden,
      receive: accept,
      read: (signal) => showApi.read(account, id, signal),
      failed(failure) {
        setOnline(false);
        setReadError(errorLabel(failure));
        if (!inaccessible(failure)) return false;
        latest.current = undefined;
        setSample(undefined);
        stream?.close();
        return true;
      },
    });
    const wake = () => {
      setHidden(document.hidden);
      if (!document.hidden) void feed.refresh();
    };
    if (stream) {
      stream.onmessage = (event: MessageEvent<string>) => {
        try {
          feed.message(parseShowFrame(id)(JSON.parse(event.data)));
        } catch {
          feed.interrupted();
        }
      };
      stream.addEventListener("heartbeat", (event: MessageEvent<string>) =>
        feed.heartbeat(Number(event.data)),
      );
      stream.onerror = feed.interrupted;
    }
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      feed.close();
      stream?.close();
    };
  }, [account, id, attempt]);
  async function act(action: ShowAction) {
    if (pending.current) return false;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setCommandError("");
    try {
      const frame = await showApi.change(
        account,
        id,
        action,
        controller.signal,
      );
      if (!controller.signal.aborted) accept(frame);
      return true;
    } catch (failure) {
      if (!controller.signal.aborted) setCommandError(errorLabel(failure));
      return false;
    } finally {
      pending.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return {
    sample,
    online,
    hidden,
    error: readError || commandError,
    busy,
    act,
    refresh: () => {
      setCommandError("");
      retry((value) => value + 1);
    },
  };
}

function Studio({ account, id }: { account: string; id: string }) {
  const { t, label } = useI18n();
  const { sample, online, hidden, error, busy, act, refresh } = useShow(
    account,
    id,
  );
  const frame = sample?.frame;
  const [sound, setSound] = useState(
    () => readAudio().enabled && !readAudio().muted,
  );
  const display = readDisplay();
  const finished = frame?.phase === "RESULTS" || frame?.phase === "CANCELLED";
  return (
    <div
      className="show-studio"
      {...(sound && frame && controlSounds(showAudio))}
      data-motion={display.motion}
      data-hidden={hidden}
      data-background={display.background}
    >
      <Environment prefs={display} game="pyramid" />
      <a className="skip" href="#show-main">
        {t("Zum Match")}
      </a>
      <header className="show-header">
        <div className="match-mark">
          <picture>
            <source
              media="(max-width: 32rem)"
              srcSet="/branding/mindclash-symbol.svg"
            />
            <img
              className="match-brand"
              src="/branding/mindclash-horizontal.svg"
              alt="MINDCLASH"
            />
          </picture>
          <Link to="/play?modus=pyramid">{t("Pyramide")}</Link>
        </div>
        <div className="ds-actions">
          <ShowConnection online={online} />
          <Button
            variant="ghost"
            aria-pressed={sound}
            data-sound="off"
            aria-label={t("Ton")}
            onClick={() => {
              const next = !sound;
              setSound(next);
              if (next) {
                showAudio.configure({
                  ...readAudio(),
                  muted: false,
                  enabled: true,
                });
                void showAudio.unlock();
              }
            }}
          >
            {sound ? (
              <Volume2 size={18} aria-hidden="true" />
            ) : (
              <VolumeX size={18} aria-hidden="true" />
            )}{" "}
            <span>{t("Ton")}</span>
          </Button>
          {frame?.host &&
            (frame.phase === "QUESTION" || frame.phase === "REVEAL") && (
              <Button
                variant="outline"
                className="ds-button--sm"
                data-sound={frame.paused ? "toggleOn" : "toggleOff"}
                aria-label={t(
                  frame.paused ? "Spiel fortsetzen" : "Spiel pausieren",
                )}
                disabled={busy || !online}
                onClick={() =>
                  void act({ kind: frame.paused ? "resume" : "pause" })
                }
              >
                {frame.paused ? (
                  <Play size={16} aria-hidden />
                ) : (
                  <Pause size={16} aria-hidden />
                )}
                <span>
                  {t(frame.paused ? "Spiel fortsetzen" : "Spiel pausieren")}
                </span>
              </Button>
            )}
        </div>
      </header>
      <main className="show-content" id="show-main">
        {error && (
          <div className="show-notice" role="alert">
            {label(error)}{" "}
            <Button variant="outline" onClick={refresh}>
              {t("Erneut laden")}
            </Button>
          </div>
        )}
        {frame ? (
          <>
            <ShowArenaAudio frame={frame} sound={sound} online={online} />
            {frame.preparation && sample ? (
              <CategoryReel
                key={frame.round}
                round={frame.round}
                total={showLevels.length}
                clock={{ epoch: frame.serverTime, measuredAt: sample.at }}
                deadline={new Date(frame.preparation.opensAt).toISOString()}
                motion={display.motion === "full"}
                paused={frame.paused}
                category={frame.preparation}
              />
            ) : (
              <div className="show-layout" data-phase={frame.phase}>
                {frame.phase === "LOBBY" ? (
                  <ShowLobby
                    account={account}
                    key={frame.id + "lobby"}
                    error={error}
                    frame={frame}
                    act={act}
                    busy={busy || !online}
                  />
                ) : (
                  <>
                    <div>
                      {finished ? (
                        <CoreFeatureProvider>
                          <ShowResults
                            frame={frame}
                            act={act}
                            busy={busy || !online}
                          />
                        </CoreFeatureProvider>
                      ) : (
                        <ShowRound
                          sample={sample}
                          sound={sound}
                          act={act}
                          busy={busy}
                          connected={online}
                        />
                      )}
                    </div>
                    <aside>
                      <ShowLadder frame={frame} />
                      <ShowPlayers
                        frame={frame}
                        act={act}
                        busy={busy || !online}
                      />
                    </aside>
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <h1>{t(error ? "Match nicht verfügbar" : "Match wird geladen")}</h1>
        )}
      </main>
    </div>
  );
}

export default function QuizshowPage() {
  const { roomId } = useParams();
  const { t } = useI18n();
  if (!roomId || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(roomId))
    return (
      <main className="show-studio">
        <div className="show-content">
          <h1>{t("Match nicht verfügbar")}</h1>
          <Link to="/play?modus=pyramid">{t("Pyramide")}</Link>
        </div>
      </main>
    );
  return (
    <MatchAuth>
      {(account) => (
        <Studio key={account + roomId} account={account} id={roomId} />
      )}
    </MatchAuth>
  );
}
