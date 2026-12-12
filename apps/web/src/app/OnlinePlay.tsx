import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  pyramidRules,
  teamCapacities,
  type QueueState,
} from "@mindclash/shared/game";
import { Button, Card } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, uncertain } from "../match/api";
import { PyramidBoard } from "../match/PyramidBoard";
import { coreApi } from "./core-api";

export function OnlinePlay({
  account,
  mode,
  code,
  format,
}: {
  account: string;
  mode: "ranked" | "unranked" | "pyramid";
  code: string | null;
  format: string | null;
}) {
  const { t, label } = useI18n();
  const navigate = useNavigate();
  const pyramid = mode === "pyramid";
  const [capacity, setCapacity] = useState<number>(() =>
    pyramid
      ? pyramidRules.maxPlayers
      : (teamCapacities.find((value) => String(value / 2) === format) ?? 2),
  );
  const [invite, setInvite] = useState(() => code?.trim().toUpperCase() ?? "");
  const [queue, setQueue] = useState<QueueState>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const action = useRef<AbortController | undefined>(undefined);
  const revision = useRef(0);
  const lobbyRequest = useRef<
    { capacity: number; requestId: string } | undefined
  >(undefined);
  useEffect(() => () => action.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      const observed = revision.current;
      try {
        const result = await coreApi.queue(account, controller.signal);
        if (
          controller.signal.aborted ||
          action.current ||
          observed !== revision.current
        )
          return;
        setQueue(result);
      } catch (reason) {
        if (!controller.signal.aborted && !action.current)
          setError(errorLabel(reason));
      } finally {
        if (!controller.signal.aborted)
          timer = setTimeout(() => void refresh(), 2200);
      }
    }
    void refresh();
    return () => {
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
  return (
    <Card className="core-panel core-setup">
      <div className="core-setup-head">
        <h2>
          {mode === "ranked"
            ? t("Ranked")
            : pyramid
              ? t("Pyramide")
              : t("Unranked")}
        </h2>
        <p>
          <Timer size={16} aria-hidden="true" />
          {mode === "ranked"
            ? t("10 Fragen, 15 Sekunden pro Frage und Rangwertung.")
            : pyramid
              ? t("{min} bis {max} Spieler · {seconds} Sekunden pro Frage", {
                  min: pyramidRules.minPlayers,
                  max: pyramidRules.maxPlayers,
                  seconds: pyramidRules.answerMs / 1000,
                })
              : t("10 Fragen, 15 Sekunden pro Frage und Standard-Punkte.")}
        </p>
      </div>
      {queue?.status === "waiting" ? (
        <>
          <p role="status">
            {queue.mode === "RANKED" ? t("Ranked") : t("Unranked")} ·{" "}
            {`${queue.capacity / 2}v${queue.capacity / 2}`} ·{" "}
            {t("Mitspieler werden gesucht …")}
          </p>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              void run((signal) => coreApi.cancel(account, signal), setQueue)
            }
          >
            {t("Suche abbrechen")}
          </Button>
        </>
      ) : (
        <>
          {pyramid ? (
            <>
              <PyramidBoard />
              <p>
                {t(
                  "Die Antwort mit den meisten Stimmen entscheidet. Bei einer falschen Antwort, Gleichstand oder ohne Stimmen endet der Versuch. Eure gesicherten Gewinnpunkte bleiben erhalten.",
                )}
              </p>
            </>
          ) : (
            <fieldset className="core-form" disabled={busy}>
              <label>
                {t("Teamformat")}
                <select
                  value={capacity}
                  onChange={(event) => setCapacity(Number(event.target.value))}
                >
                  {teamCapacities.map((item) => (
                    <option key={item} value={item}>
                      {`${item / 2}v${item / 2}`}
                    </option>
                  ))}
                </select>
              </label>
            </fieldset>
          )}
          <div className="ds-actions">
            {!pyramid && (
              <Button
                disabled={busy}
                onClick={() =>
                  void run(
                    (signal) =>
                      coreApi.enqueue(
                        account,
                        mode === "ranked" ? "RANKED" : "UNRANKED",
                        capacity,
                        signal,
                      ),
                    setQueue,
                  )
                }
              >
                {t("Match suchen")}
              </Button>
            )}
            {mode !== "ranked" && (
              <Button
                variant={pyramid ? "primary" : "outline"}
                disabled={busy}
                onClick={() => {
                  if (lobbyRequest.current?.capacity !== capacity)
                    lobbyRequest.current = {
                      capacity,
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
                        pyramid ? "PYRAMID" : "UNRANKED",
                      ),
                    go,
                    true,
                  );
                }}
              >
                {t("Private Lobby erstellen")}
              </Button>
            )}
          </div>
          {mode !== "ranked" && (
            <form
              className="core-filter"
              onSubmit={(event) => {
                event.preventDefault();
                void run((signal) => coreApi.join(account, invite, signal), go);
              }}
            >
              <label>
                {t("Lobby-Code")}
                <input
                  value={invite}
                  onChange={(event) =>
                    setInvite(event.target.value.toUpperCase())
                  }
                  pattern="[A-F0-9]{10}"
                  maxLength={10}
                  required
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
              <Button variant="outline" type="submit" disabled={busy}>
                {t("Lobby beitreten")}
              </Button>
            </form>
          )}
        </>
      )}
      {error && <p role="alert">{label(error)}</p>}
    </Card>
  );
}
