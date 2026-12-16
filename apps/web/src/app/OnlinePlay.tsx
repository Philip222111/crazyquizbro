import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Locale } from "@mindclash/shared";
import { teamCapacities, type QueueState } from "@mindclash/shared/game";
import { Button, Card } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { nativeNames } from "../i18n/messages";
import { errorLabel, uncertain } from "../match/api";
import { ModeSummary } from "./CoreOnlinePages";
import { coreApi } from "./core-api";
import { QuestionLanguageField, useQuestionLanguage } from "./QuestionLanguage";

function invitationCode(input: string) {
  const value = input.trim();
  const valid = (code: string) =>
    /^[a-f0-9]{10}$/i.test(code) ? code.toUpperCase() : "";
  const plain = valid(value.replace(/[\s-]/g, ""));
  if (plain) return plain;
  try {
    const url = new URL(value);
    if (
      url.origin !== window.location.origin ||
      url.pathname !== "/play" ||
      url.searchParams.get("modus") !== "unranked" ||
      url.searchParams.getAll("code").length !== 1
    )
      return "";
    return valid(url.searchParams.get("code") ?? "");
  } catch {
    return "";
  }
}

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
  const { t, label } = useI18n();
  const questions = useQuestionLanguage(account, "online");
  const { language } = questions;
  const navigate = useNavigate();
  const [capacity, setCapacity] = useState<number>(
    () => teamCapacities.find((value) => String(value / 2) === format) ?? 2,
  );
  const [invite, setInvite] = useState(() => code?.trim().toUpperCase() ?? "");
  const [invalidInvite, setInvalidInvite] = useState(false);
  const [queue, setQueue] = useState<QueueState>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const action = useRef<AbortController | undefined>(undefined);
  const revision = useRef(0);
  const lobbyRequest = useRef<
    { capacity: number; language: Locale; requestId: string } | undefined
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
      <ModeSummary mode={mode} />
      <div className="core-setup-head">
        <h2>{mode === "ranked" ? t("Ranked") : t("Unranked")}</h2>
        <p>
          <Timer size={16} aria-hidden="true" />
          {mode === "ranked"
            ? t("10 Fragen, 15 Sekunden pro Frage und Rangwertung.")
            : t("10 Fragen, 15 Sekunden pro Frage und Standard-Punkte.")}
        </p>
      </div>
      {queue?.status === "waiting" ? (
        <>
          <p role="status">
            {queue.mode === "RANKED" ? t("Ranked") : t("Unranked")} ·{" "}
            {`${queue.capacity / 2}v${queue.capacity / 2}`} ·{" "}
            <span lang={queue.language}>{nativeNames[queue.language]}</span> ·{" "}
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
          {mode === "unranked" && (
            <form
              className="core-filter join-lobby"
              onSubmit={(event) => {
                event.preventDefault();
                const value = invitationCode(invite);
                if (!value) {
                  setInvalidInvite(true);
                  return;
                }
                void run((signal) => coreApi.join(account, value, signal), go);
              }}
            >
              <label>
                {t("Lobby-Code oder Einladungslink")}
                <input
                  value={invite}
                  onChange={(event) => {
                    const text = event.currentTarget.value;
                    setInvalidInvite(false);
                    setInvite(invitationCode(text) || text);
                  }}
                  disabled={busy}
                  aria-invalid={invalidInvite}
                  aria-describedby={invalidInvite ? "invite-error" : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  dir="ltr"
                />
              </label>
              <Button
                variant={code ? "primary" : "outline"}
                type="submit"
                disabled={busy || !invite.trim()}
              >
                {t("Lobby beitreten")}
              </Button>
              {invalidInvite && (
                <p role="alert" id="invite-error">
                  {t(
                    "Gib den zehnstelligen Code (0–9, A–F) oder den Link dieser Unranked-Lobby ein.",
                  )}
                </p>
              )}
            </form>
          )}
          <fieldset className="core-form" disabled={busy}>
            <QuestionLanguageField selection={questions} />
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
          <div className="ds-actions">
            <Button
              disabled={busy || questions.checking}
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
                  setQueue,
                )
              }
            >
              {t("Match suchen")}
            </Button>
            {mode !== "ranked" && (
              <Button
                variant="outline"
                disabled={busy || questions.checking}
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
                {t("Private Lobby erstellen")}
              </Button>
            )}
          </div>
        </>
      )}
      {error && <p role="alert">{label(error)}</p>}
    </Card>
  );
}
