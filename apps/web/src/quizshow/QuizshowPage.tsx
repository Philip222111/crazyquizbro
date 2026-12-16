import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Volume2, VolumeX } from "lucide-react";
import type { ShowAction, ShowFrame } from "@mindclash/shared/quizshow";
import { MatchAuth } from "../match/MatchPage";
import { Environment } from "../environments/Environment";
import { ApiClientError } from "../api-client";
import { Button } from "../components/ui";
import { errorLabel } from "../match/api";
import { useI18n } from "../i18n/LanguageProvider";
import { readAudio } from "../audio/audio-settings";
import { readDisplay } from "../settings/display";
import { showApi } from "./api";
import { ShowArenaAudio, ShowConnection } from "./ShowSignals";
import { ShowLadder } from "./ShowLadder";
import { ShowPlayers, ShowResults, ShowRound } from "./ShowArena";
import { ShowLobby } from "./ShowLobby";
import { showAudio } from "./show-audio";
import "./quizshow.css";

function useShow(account: string, id: string) {
  const [sample, setSample] = useState<{ frame: ShowFrame; at: number }>();
  const [online, setOnline] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, retry] = useState(0);
  const pending = useRef<AbortController>(undefined);
  const accept = (frame: ShowFrame) =>
    setSample((previous) =>
      previous && previous.frame.version > frame.version
        ? previous
        : { frame, at: performance.now() },
    );
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    const stream = showApi.events(id);
    let live = false;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        if (!live) {
          const frame = await showApi.read(account, id, controller.signal);
          if (!controller.signal.aborted) {
            accept(frame);
            setOnline(true);
            setError("");
          }
        }
      } catch (failure) {
        if (!controller.signal.aborted && !live) {
          setOnline(false);
          setError(errorLabel(failure));
          if (
            failure instanceof ApiClientError &&
            (failure.status === 404 || failure.status === 401)
          ) {
            setSample(undefined);
            stream.close();
          }
        }
      } finally {
        if (!controller.signal.aborted)
          timer = setTimeout(() => void refresh(), 10_000);
      }
    }
    stream.onmessage = (event: MessageEvent<string>) => {
      if (controller.signal.aborted) return;
      try {
        accept(JSON.parse(event.data) as ShowFrame);
        live = true;
        setOnline(true);
      } catch {
        live = false;
      }
    };
    stream.onerror = () => {
      live = false;
      setOnline(false);
    };
    void refresh();
    return () => {
      controller.abort();
      stream.close();
      clearTimeout(timer);
    };
  }, [account, id, attempt]);
  async function act(action: ShowAction) {
    if (pending.current) return false;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError("");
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
      if (!controller.signal.aborted) setError(errorLabel(failure));
      return false;
    } finally {
      pending.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return {
    sample,
    online,
    error,
    busy,
    act,
    refresh: () => retry((value) => value + 1),
  };
}

function Studio({ account, id }: { account: string; id: string }) {
  const { t, label } = useI18n();
  const { sample, online, error, busy, act, refresh } = useShow(account, id);
  const frame = sample?.frame;
  const [sound, setSound] = useState(
    () => readAudio().enabled && !readAudio().muted,
  );
  const [tick, setTick] = useState(() => performance.now());
  const display = readDisplay();
  const timed = !!frame?.timer && !frame.paused && !frame.submitted;
  useEffect(() => {
    if (!timed) return;
    const timer = setInterval(() => setTick(performance.now()), 125);
    return () => clearInterval(timer);
  }, [timed]);
  const seconds =
    frame?.timer && sample
      ? Math.max(
          0,
          Math.ceil(
            (frame.timer.deadline -
              frame.serverTime -
              (frame.paused ? 0 : Math.max(0, tick - sample.at))) /
              1000,
          ),
        )
      : 0;
  const finished = frame?.phase === "RESULTS" || frame?.phase === "CANCELLED";
  return (
    <div
      className="show-studio"
      data-motion={display.motion}
      data-background={display.background}
    >
      <Environment prefs={display} game="pyramid" />
      <a className="skip" href="#show-main">
        {t("Zum Match")}
      </a>
      <header className="show-header">
        <Link to="/play?modus=pyramid" className="ds-button ds-button--outline">
          {t("Pyramide")}
        </Link>
        <div className="ds-actions">
          <ShowConnection online={online} />
          <Button
            variant="ghost"
            aria-pressed={sound}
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
            {t("Ton")}
          </Button>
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
            <ShowArenaAudio frame={frame} sound={sound} seconds={seconds} />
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
                      <ShowResults
                        frame={frame}
                        act={act}
                        busy={busy || !online}
                      />
                    ) : (
                      <ShowRound
                        frame={frame}
                        seconds={seconds}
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
