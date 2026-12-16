import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import {
  REALTIME_EVENTS as E,
  REALTIME_STATUS,
  type RealtimeHealth,
  type PeerStatus,
} from "@mindclash/shared";
import { api, ApiClientError, object } from "../api-client";
import { createRealtimeClient, initialLab } from "./client";

const labels: Record<PeerStatus, string> = {
  connected: "Verbunden",
  disconnected: "Getrennt",
  connecting: "Verbindung läuft",
  reconnecting: "Wiederverbindung läuft",
};

function labStatus(value: unknown): RealtimeHealth {
  const envelope = object(value);
  const { database, redis, gateway, metrics } = object(envelope.data);
  const counts = object(metrics);
  const count = (key: keyof RealtimeHealth["metrics"]) => {
    const n = counts[key];
    if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0)
      throw new ApiClientError("invalid");
    return n;
  };
  if (
    envelope.success !== true ||
    (database !== "available" &&
      database !== "unavailable" &&
      database !== "not_configured") ||
    (redis !== "disabled" &&
      redis !== "available" &&
      redis !== "unavailable") ||
    (gateway !== "disabled" &&
      gateway !== "available" &&
      gateway !== "unavailable")
  )
    throw new ApiClientError("invalid");
  return {
    database,
    redis,
    gateway,
    metrics: {
      connections: count("connections"),
      rooms: count("rooms"),
      received: count("received"),
      rejected: count("rejected"),
      disconnects: count("disconnects"),
      redisErrors: count("redisErrors"),
      rateLimit: count("rateLimit"),
    },
  };
}
const describe = (status: string) =>
  status === "available"
    ? "Erreichbar"
    : status === "unavailable"
      ? "Nicht erreichbar"
      : "Nicht konfiguriert";

export default function RealtimeLab() {
  const { t, locale } = useI18n();
  const [state, setState] = useState(initialLab);
  const [health, setHealth] = useState<RealtimeHealth>();
  const [healthError, setHealthError] = useState<string>();
  const [error, setError] = useState<string>();
  const [roomId, setRoomId] = useState("");
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const client = useRef<ReturnType<typeof createRealtimeClient> | undefined>(
    undefined,
  );
  useEffect(() => {
    const current = createRealtimeClient(setState);
    client.current = current;
    return () => {
      client.current = undefined;
      current.destroy();
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      try {
        const result = await api.get(REALTIME_STATUS, labStatus, {
          signal: controller.signal,
          retry: false,
        });
        if (controller.signal.aborted) return;
        setHealth(result);
        setHealthError(undefined);
      } catch {
        if (controller.signal.aborted) return;
        setHealth(undefined);
        setHealthError("Technischer Backend-Status nicht verfügbar.");
      }
    }
    void check();
    const interval = setInterval(() => {
      void check();
    }, 5000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, []);
  async function run(
    action: (
      current: ReturnType<typeof createRealtimeClient>,
    ) => Promise<unknown>,
  ) {
    const current = client.current;
    if (!current) return;
    setWorking(true);
    setError(undefined);
    try {
      await action(current);
    } catch (failure) {
      if (client.current === current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Echtzeitaktion fehlgeschlagen.",
        );
    } finally {
      if (client.current === current) setWorking(false);
    }
  }
  const ms = (value: number | undefined) =>
    value === undefined ? "—" : value.toFixed(1) + " ms";
  const connected = state.status === "connected";
  const activeRoom = state.room?.roomId;
  return (
    <section
      className="panel category-panel realtime-lab"
      aria-labelledby="realtime-title"
    >
      <h2 id="realtime-title">{t("Echtzeit-Testlabor")}</h2>
      <p>Nur Entwicklung · Technische Sitzungen ohne Benutzerkonto</p>
      <dl className="realtime-facts">
        <div>
          <dt>Backend</dt>
          <dd>{health ? "Erreichbar" : "—"}</dd>
        </div>
        <div>
          <dt>PostgreSQL</dt>
          <dd>{health ? describe(health.database) : "—"}</dd>
        </div>
        <div>
          <dt>Redis</dt>
          <dd>{health ? describe(health.redis) : "—"}</dd>
        </div>
        <div>
          <dt>Gateway</dt>
          <dd>{health ? describe(health.gateway) : "—"}</dd>
        </div>
        <div>
          <dt>WebSocket</dt>
          <dd data-testid="socket-status" aria-live="polite">
            {labels[state.status]}
          </dd>
        </div>
        <div>
          <dt>Latenz</dt>
          <dd data-testid="latency">{ms(state.latency)}</dd>
        </div>
        <div>
          <dt>Durchschnitt</dt>
          <dd>{ms(state.average)}</dd>
        </div>
        <div>
          <dt>Letzter Ping</dt>
          <dd>
            {state.lastPingAt
              ? new Date(state.lastPingAt).toLocaleTimeString(locale)
              : "—"}
          </dd>
        </div>
        <div>
          <dt>Verbindungs-ID</dt>
          <dd>{state.connectionId ?? "—"}</dd>
        </div>
        <div>
          <dt>Raum-ID</dt>
          <dd data-testid="room-id">{activeRoom ?? "—"}</dd>
        </div>
        <div>
          <dt>{t("Teilnehmer")}</dt>
          <dd data-testid="room-count">{state.room?.memberCount ?? "—"}</dd>
        </div>
        <div>
          <dt>Gesendete Aktionen / empfangene Ereignisse</dt>
          <dd>
            {state.sent} / {state.received}
          </dd>
        </div>
        <div>
          <dt>Wiederverbindungen / Versuche / Abbrüche</dt>
          <dd>
            {state.reconnects} / {state.attempts} / {state.disconnects}
          </dd>
        </div>
      </dl>
      <p aria-live="polite">{error ?? state.error ?? healthError}</p>
      <div className="realtime-actions">
        <button
          disabled={state.status !== "disconnected"}
          onClick={() => {
            setError(undefined);
            client.current?.connect();
          }}
        >
          Verbindung herstellen
        </button>
        <button
          disabled={state.status === "disconnected"}
          onClick={() => client.current?.disconnect()}
        >
          Verbindung trennen
        </button>
        <button
          disabled={!connected || working}
          onClick={() => void run((current) => current.ping())}
        >
          Ping ausführen
        </button>
        <button
          disabled={!connected || working || !!activeRoom}
          onClick={() => void run((current) => current.request(E.join, {}))}
        >
          Testraum erstellen
        </button>
      </div>
      <div className="realtime-actions">
        <label>
          Raum-ID eingeben
          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            maxLength={36}
          />
        </label>
        <button
          disabled={
            !connected || working || !!activeRoom || roomId.trim().length !== 36
          }
          onClick={() =>
            void run((current) =>
              current.request(E.join, { roomId: roomId.trim() }),
            )
          }
        >
          Testraum beitreten
        </button>
        <button
          disabled={!activeRoom || !connected || working}
          onClick={() => {
            if (activeRoom)
              void run((current) =>
                current.request(E.leave, { roomId: activeRoom }),
              );
          }}
        >
          Testraum verlassen
        </button>
      </div>
      <div className="realtime-actions">
        <label>
          Testnachricht
          <input
            value={message}
            maxLength={240}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        <button
          disabled={!activeRoom || !connected || working || !message.trim()}
          onClick={() => {
            if (activeRoom)
              void run(async (current) => {
                await current.request(E.message, {
                  roomId: activeRoom,
                  text: message,
                });
                if (client.current === current) setMessage("");
              });
          }}
        >
          Testnachricht senden
        </button>
      </div>
      {state.recent.length > 0 && (
        <div>
          <h3>Letzte technische Ereignisse</h3>
          <ol>
            {state.recent.map((entry) => (
              <li key={entry.id}>{entry.label}</li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
